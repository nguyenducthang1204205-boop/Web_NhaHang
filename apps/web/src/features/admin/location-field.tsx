"use client";

import { Crosshair, Link2, LoaderCircle, MapPin } from "lucide-react";
import { useState, useTransition } from "react";

import { Button } from "@/components/ui/button";
import { Field, fieldA11y, Input } from "@/components/ui/field";
import { mapEmbedUrl } from "@/lib/format";

import { resolveMapLinkAction } from "./actions";

/** Tìm toạ độ trong link Google Maps (nhiều định dạng) hoặc chuỗi "21.02, 105.85". */
export function extractCoordinates(input: string): { lat: number; lng: number } | null {
  const text = decodeURIComponent(input);
  const patterns = [
    /!3d(-?\d+(?:\.\d+)?)!4d(-?\d+(?:\.\d+)?)/, // vị trí ghim chính xác
    /@(-?\d+(?:\.\d+)?),(-?\d+(?:\.\d+)?)/, // tâm bản đồ
    /[?&](?:q|query|ll|destination|center)=(-?\d+(?:\.\d+)?),\s*(-?\d+(?:\.\d+)?)/,
    /^\s*(-?\d{1,2}(?:\.\d+)?)\s*[,; ]\s*(-?\d{1,3}(?:\.\d+)?)\s*$/,
  ];
  for (const re of patterns) {
    const m = text.match(re);
    const lat = Number(m?.[1]);
    const lng = Number(m?.[2]);
    if (m && Math.abs(lat) <= 90 && Math.abs(lng) <= 180) return { lat, lng };
  }
  return null;
}

const round = (n: number) => String(Math.round(n * 1e6) / 1e6);

/**
 * Ghim vị trí cơ sở trên Google Maps:
 * dán link Google Maps → tự lấy toạ độ; hoặc dùng vị trí hiện tại; xem trước bản đồ ngay.
 */
export function LocationField({
  defaultLat,
  defaultLng,
  defaultMapUrl,
  addressQuery,
  errors,
}: {
  defaultLat: number | null;
  defaultLng: number | null;
  defaultMapUrl: string;
  /** Địa chỉ hiện tại trong form — dùng xem trước khi chưa có toạ độ. */
  addressQuery: string;
  errors: { latitude?: string; longitude?: string; mapUrl?: string };
}) {
  const [lat, setLat] = useState(defaultLat === null ? "" : String(defaultLat));
  const [lng, setLng] = useState(defaultLng === null ? "" : String(defaultLng));
  const [link, setLink] = useState("");
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);
  const [pending, startTransition] = useTransition();
  const [locating, setLocating] = useState(false);

  const apply = (c: { lat: number; lng: number }, text: string) => {
    setLat(round(c.lat));
    setLng(round(c.lng));
    setMessage({ ok: true, text });
  };

  const readLink = () => {
    const direct = extractCoordinates(link);
    if (direct) return apply(direct, "Đã lấy toạ độ từ link.");
    startTransition(async () => {
      const full = await resolveMapLinkAction(link);
      const coords = full ? extractCoordinates(full) : null;
      if (coords) apply(coords, "Đã lấy toạ độ từ link.");
      else
        setMessage({
          ok: false,
          text: "Không đọc được toạ độ. Trên Google Maps, nhấn giữ (hoặc chuột phải) vào điểm cần ghim, sao chép toạ độ rồi dán vào đây.",
        });
    });
  };

  const useMyLocation = () => {
    if (!navigator.geolocation) {
      setMessage({ ok: false, text: "Trình duyệt không hỗ trợ định vị." });
      return;
    }
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLocating(false);
        apply(
          { lat: pos.coords.latitude, lng: pos.coords.longitude },
          "Đã ghim vị trí hiện tại của bạn.",
        );
      },
      () => {
        setLocating(false);
        setMessage({
          ok: false,
          text: "Không lấy được vị trí — hãy cho phép trình duyệt truy cập vị trí.",
        });
      },
      { enableHighAccuracy: true, timeout: 10_000 },
    );
  };

  const hasCoords =
    lat !== "" && lng !== "" && !Number.isNaN(Number(lat)) && !Number.isNaN(Number(lng));
  const previewQuery = hasCoords ? `${lat},${lng}` : addressQuery;

  return (
    <div className="grid gap-5 sm:col-span-2 lg:grid-cols-2">
      <div className="flex flex-col gap-4">
        <Field id="map-link" label="Dán link Google Maps hoặc toạ độ">
          <div className="flex gap-2">
            <Input
              id="map-link"
              value={link}
              onChange={(e) => setLink(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  readLink();
                }
              }}
              placeholder="https://maps.app.goo.gl/… hoặc 21.0285, 105.8542"
            />
            <Button
              variant="outline"
              size="sm"
              className="h-12 shrink-0"
              onClick={readLink}
              disabled={!link.trim() || pending}
            >
              {pending ? (
                <LoaderCircle className="size-4 animate-spin" aria-hidden />
              ) : (
                <Link2 className="size-4" aria-hidden />
              )}
              Lấy toạ độ
            </Button>
          </div>
        </Field>

        <div className="grid grid-cols-2 gap-3">
          <Field id="latitude" label="Vĩ độ (lat)" error={errors.latitude}>
            <Input
              {...fieldA11y("latitude", errors.latitude)}
              name="latitude"
              inputMode="decimal"
              value={lat}
              onChange={(e) => setLat(e.target.value)}
              placeholder="21.0285"
            />
          </Field>
          <Field id="longitude" label="Kinh độ (lng)" error={errors.longitude}>
            <Input
              {...fieldA11y("longitude", errors.longitude)}
              name="longitude"
              inputMode="decimal"
              value={lng}
              onChange={(e) => setLng(e.target.value)}
              placeholder="105.8542"
            />
          </Field>
        </div>

        <div className="flex flex-wrap gap-2">
          <Button variant="outline" size="sm" onClick={useMyLocation} disabled={locating}>
            {locating ? (
              <LoaderCircle className="size-4 animate-spin" aria-hidden />
            ) : (
              <Crosshair className="size-4" aria-hidden />
            )}
            Dùng vị trí hiện tại
          </Button>
          {hasCoords ? (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                setLat("");
                setLng("");
                setMessage(null);
              }}
            >
              Xoá ghim
            </Button>
          ) : null}
        </div>

        {message ? (
          <p role="status" className={message.ok ? "text-sm text-success" : "text-sm text-danger"}>
            {message.text}
          </p>
        ) : null}

        <Field
          id="mapUrl"
          label="Link chỉ đường riêng (tuỳ chọn)"
          hint="Để trống: nút “Chỉ đường” tự mở Google Maps theo toạ độ/địa chỉ."
          error={errors.mapUrl}
        >
          <Input
            {...fieldA11y("mapUrl", errors.mapUrl, "x")}
            name="mapUrl"
            defaultValue={defaultMapUrl}
            placeholder="https://maps.app.goo.gl/…"
          />
        </Field>
      </div>

      <div className="flex flex-col gap-2">
        <p className="flex items-center gap-1.5 text-sm font-medium text-body">
          <MapPin className="size-4 text-primary" aria-hidden />
          Xem trước{" "}
          {hasCoords ? "(theo toạ độ ghim)" : "(theo địa chỉ — nên ghim toạ độ cho chính xác)"}
        </p>
        {previewQuery.trim() ? (
          <iframe
            key={previewQuery}
            title="Xem trước vị trí trên Google Maps"
            src={mapEmbedUrl(previewQuery)}
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            className="aspect-[4/3] w-full rounded-xl border border-border"
          />
        ) : (
          <div className="grid aspect-[4/3] place-items-center rounded-xl border border-dashed border-border-strong text-sm text-subtle">
            Nhập địa chỉ hoặc toạ độ để xem bản đồ
          </div>
        )}
      </div>
    </div>
  );
}
