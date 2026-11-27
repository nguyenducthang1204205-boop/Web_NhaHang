import { images } from "./images.js";
import type { Branch } from "@nha-hang-668/shared";

/**
 * Cơ sở chính (co-so-1): địa chỉ thật tại Phổ Yên, Thái Nguyên.
 * ⚠️ co-so-2…5 là dữ liệu mẫu — các bài test e2e dùng co-so-5 ("sắp khai trương"); trên web thật hãy ẩn/xoá ở Trang quản trị.
 */
export const branches: Branch[] = [
  {
    id: "co-so-1",
    name: "668 Phổ Yên",
    address: "Khu ẩm thực Lê Hồng Phong",
    district: "Phường Phổ Yên",
    city: "Thái Nguyên",
    phone: "0868 668 601",
    openingHours: "10:00 – 23:00",
    capacity: 280,
    amenities: ["vip-room", "car-parking", "events"],
    image: { src: images.interiorDark, alt: "Không gian sảnh chính Nhà Hàng 668 Phổ Yên" },
    status: "open",
  },
  {
    id: "co-so-2",
    name: "668 Hồ Tây",
    address: "Số 6 Quảng An",
    district: "Tây Hồ",
    city: "Hà Nội",
    phone: "0868 668 602",
    openingHours: "10:00 – 23:30",
    capacity: 220,
    amenities: ["rooftop", "outdoor", "vip-room"],
    image: { src: images.terrace, alt: "Tầng thượng nhìn ra Hồ Tây" },
    status: "open",
  },
  {
    id: "co-so-3",
    name: "668 Cầu Giấy",
    address: "Số 168 Trần Thái Tông",
    district: "Cầu Giấy",
    city: "Hà Nội",
    phone: "0868 668 603",
    openingHours: "10:00 – 23:00",
    capacity: 320,
    amenities: ["vip-room", "car-parking", "kids", "events"],
    image: { src: images.interiorWarm, alt: "Không gian ấm cúng cơ sở Cầu Giấy" },
    status: "open",
  },
  {
    id: "co-so-4",
    name: "668 Long Biên",
    address: "Số 66 Nguyễn Văn Cừ",
    district: "Long Biên",
    city: "Hà Nội",
    phone: "0868 668 604",
    openingHours: "10:00 – 23:00",
    capacity: 260,
    amenities: ["outdoor", "car-parking", "kids"],
    image: { src: images.interiorGreen, alt: "Sân vườn xanh mát cơ sở Long Biên" },
    status: "open",
  },
  {
    id: "co-so-5",
    name: "668 Thanh Xuân",
    address: "Số 8 Nguyễn Tuân",
    district: "Thanh Xuân",
    city: "Hà Nội",
    phone: "0868 668 605",
    openingHours: "10:00 – 23:00",
    capacity: 240,
    amenities: ["vip-room", "events"],
    image: { src: images.interiorWindow, alt: "Phòng ăn view kính cơ sở Thanh Xuân" },
    status: "coming-soon",
  },
];
