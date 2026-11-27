/**
 * Ảnh minh hoạ tạm thời (dữ liệu seed) từ Unsplash (giấy phép miễn phí).
 * Khi có ảnh chụp thật của nhà hàng: đặt vào /public/images và đổi `src` thành "/images/ten-anh.jpg".
 */
const unsplash = (id: string, width = 1600) =>
  `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=${width}&q=80`;

export const images = {
  heroHotpot: unsplash("1617093727343-374698b1b08d", 2400),
  shrimpBowl: unsplash("1569718212165-3a8278d5f624"),
  shrimpPan: unsplash("1625943553852-781c6dd46faa"),
  shrimpCurry: unsplash("1559847844-5315695dadae"),
  roeSauce: unsplash("1574484284002-952d92456975"),
  seafoodIce: unsplash("1615141982883-c7ad0e69fd62"),
  seafoodPlatter: unsplash("1606850780554-b55ea4dd0b70"),
  hotpotPan: unsplash("1623341214825-9f4f963727da"),
  noodleBowl: unsplash("1555126634-323283e090fa"),
  beefPho: unsplash("1582878826629-29b7ad1cdc43"),
  herbBowl: unsplash("1576577445504-6af96477db52"),
  chopsticks: unsplash("1526318896980-cf78c088247c"),
  vietSpread: unsplash("1504674900247-0877df9cc836"),
  grilledSkewers: unsplash("1555939594-58d7cb561ad1"),
  ribs: unsplash("1544025162-d76694265947"),
  dumplings: unsplash("1534422298391-e4f8c172dddb"),
  dimSum: unsplash("1563245372-f21724e3856d"),
  cocktails: unsplash("1551024709-8f23befc6f87"),
  cocktailDark: unsplash("1514362545857-3bc16c4c7d1b"),
  beer: unsplash("1608270586620-248524c67de9"),
  interiorDark: unsplash("1517248135467-4c7edcad34c4"),
  interiorWarm: unsplash("1590846406792-0adc7f938f1d"),
  interiorWindow: unsplash("1550966871-3ed3cdb5ed0c"),
  interiorGreen: unsplash("1514933651103-005eec06c04b"),
  terrace: unsplash("1559339352-11d035aa65de"),
  bar: unsplash("1528605248644-14dd04022da1"),
  fineDining: unsplash("1414235077428-338989a2e8c0"),
  friendsDining: unsplash("1466978913421-dad2ebd01d17"),
  sharingTable: unsplash("1537047902294-62a40c20a6ae"),
  chef: unsplash("1551218808-94e220e084d2"),
} as const;
