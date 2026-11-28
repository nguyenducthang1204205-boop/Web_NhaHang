-- prisma: 20261128063304_analytics
-- Bản cho D1: thêm cột bằng ALTER TABLE (không dựng lại bảng Reservation như bản Prisma sinh ra)
-- → giữ nguyên dữ liệu đơn đặt bàn, kết quả tương đương schema.prisma.

-- Nguồn khách của đơn đặt bàn
ALTER TABLE "Reservation" ADD COLUMN "source" TEXT NOT NULL DEFAULT '';
CREATE INDEX "Reservation_createdAt_idx" ON "Reservation"("createdAt");

-- Thống kê truy cập
CREATE TABLE "AnalyticsEvent" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "day" TEXT NOT NULL,
    "visitor" TEXT NOT NULL,
    "type" TEXT NOT NULL,
    "path" TEXT NOT NULL,
    "source" TEXT NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX "AnalyticsEvent_day_type_idx" ON "AnalyticsEvent"("day", "type");
