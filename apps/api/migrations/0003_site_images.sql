-- prisma: 20261126215856_site_images
-- CreateTable
CREATE TABLE "SiteImage" (
    "key" TEXT NOT NULL PRIMARY KEY,
    "url" TEXT NOT NULL,
    "alt" TEXT NOT NULL DEFAULT '',
    "updatedAt" DATETIME NOT NULL
);
