// PCBuilder UA 2026 — база комплектующих и пресетов
// Цены: украинский рынок, декабрь 2026 (грн)

const CATEGORIES = [
  { id: 'cpu', name: 'Процессоры', icon: '🧠' },
  { id: 'gpu', name: 'Видеокарты', icon: '🎮' },
  { id: 'mb',  name: 'Мат. платы', icon: '🔌' },
  { id: 'ram', name: 'ОЗУ (RAM)', icon: '💾' },
  { id: 'ssd', name: 'SSD Накопители', icon: '⚡' },
  { id: 'cooler', name: 'Охлаждение', icon: '❄️' },
  { id: 'psu', name: 'Блоки питания', icon: '🔋' },
  { id: 'case', name: 'Корпуса', icon: '🏢' }
];

const DB = {
  cpu: [
    // AMD Ryzen 9000 / 9000X3D
    { id: 'r9_9950x3d', name: 'AMD Ryzen 9 9950X3D', series: 'Ryzen 9000', socket: 'AM5', ramType: 'DDR5', cores: '16C/32T', clock: '5.7 ГГц', tdp: 170, score: 100, price: 27900 },
    { id: 'r7_9800x3d', name: 'AMD Ryzen 7 9800X3D', series: 'Ryzen 9000', socket: 'AM5', ramType: 'DDR5', cores: '8C/16T', clock: '5.2 ГГц', tdp: 120, score: 98, price: 19900 },
    { id: 'r7_9700x', name: 'AMD Ryzen 7 9700X', series: 'Ryzen 9000', socket: 'AM5', ramType: 'DDR5', cores: '8C/16T', clock: '5.5 ГГц', tdp: 65, score: 86, price: 12900 },
    { id: 'r5_9600x', name: 'AMD Ryzen 5 9600X', series: 'Ryzen 9000', socket: 'AM5', ramType: 'DDR5', cores: '6C/12T', clock: '5.4 ГГц', tdp: 65, score: 81, price: 8900 },
    // AMD Ryzen 7000
    { id: 'r7_7800x3d', name: 'AMD Ryzen 7 7800X3D', series: 'Ryzen 7000', socket: 'AM5', ramType: 'DDR5', cores: '8C/16T', clock: '5.0 ГГц', tdp: 120, score: 92, price: 16900 },
    { id: 'r7_7700', name: 'AMD Ryzen 7 7700', series: 'Ryzen 7000', socket: 'AM5', ramType: 'DDR5', cores: '8C/16T', clock: '5.3 ГГц', tdp: 65, score: 80, price: 8900 },
    { id: 'r5_7500f', name: 'AMD Ryzen 5 7500F', series: 'Ryzen 7000', socket: 'AM5', ramType: 'DDR5', cores: '6C/12T', clock: '5.0 ГГц', tdp: 65, score: 75, price: 5900 },
    // AMD Ryzen 5000 / 3000
    { id: 'r7_5700x3d', name: 'AMD Ryzen 7 5700X3D', series: 'Ryzen 5000', socket: 'AM4', ramType: 'DDR4', cores: '8C/16T', clock: '4.1 ГГц', tdp: 105, score: 78, price: 8400 },
    { id: 'r7_5700x', name: 'AMD Ryzen 7 5700X', series: 'Ryzen 5000', socket: 'AM4', ramType: 'DDR4', cores: '8C/16T', clock: '4.6 ГГц', tdp: 65, score: 67, price: 5900 },
    { id: 'r5_5600', name: 'AMD Ryzen 5 5600', series: 'Ryzen 5000', socket: 'AM4', ramType: 'DDR4', cores: '6C/12T', clock: '4.4 ГГц', tdp: 65, score: 62, price: 4200 },
    { id: 'r5_5500', name: 'AMD Ryzen 5 5500', series: 'Ryzen 5000', socket: 'AM4', ramType: 'DDR4', cores: '6C/12T', clock: '4.2 ГГц', tdp: 65, score: 54, price: 3350 },
    { id: 'r5_3600', name: 'AMD Ryzen 5 3600', series: 'Ryzen 5000', socket: 'AM4', ramType: 'DDR4', cores: '6C/12T', clock: '4.2 ГГц', tdp: 65, score: 49, price: 2650, used: true },
    // Intel Core Ultra 200S
    { id: 'cu9_285k', name: 'Intel Core Ultra 9 285K', series: 'Core Ultra 200S', socket: 'LGA1851', ramType: 'DDR5', cores: '24C/24T', clock: '5.7 ГГц', tdp: 250, score: 95, price: 23900 },
    { id: 'cu7_265k', name: 'Intel Core Ultra 7 265K', series: 'Core Ultra 200S', socket: 'LGA1851', ramType: 'DDR5', cores: '20C/20T', clock: '5.5 ГГц', tdp: 200, score: 89, price: 15900 },
    { id: 'cu5_245k', name: 'Intel Core Ultra 5 245K', series: 'Core Ultra 200S', socket: 'LGA1851', ramType: 'DDR5', cores: '14C/14T', clock: '5.2 ГГц', tdp: 159, score: 83, price: 11900 },
    // Intel Core 14/13/12/10 Gen
    { id: 'i9_14900k', name: 'Intel Core i9-14900K', series: 'Intel i7 / i9', socket: 'LGA1700', ramType: 'DDR5', cores: '24C/32T', clock: '6.0 ГГц', tdp: 253, score: 94, price: 20900 },
    { id: 'i7_14700k', name: 'Intel Core i7-14700K', series: 'Intel i7 / i9', socket: 'LGA1700', ramType: 'DDR5', cores: '20C/28T', clock: '5.6 ГГц', tdp: 220, score: 89, price: 14900 },
    { id: 'i5_14600k', name: 'Intel Core i5-14600K', series: 'Intel Core i5', socket: 'LGA1700', ramType: 'DDR5', cores: '14C/20T', clock: '5.3 ГГц', tdp: 181, score: 84, price: 10400 },
    { id: 'i5_13600k', name: 'Intel Core i5-13600K', series: 'Intel Core i5', socket: 'LGA1700', ramType: 'DDR5', cores: '14C/20T', clock: '5.1 ГГц', tdp: 181, score: 80, price: 9200 },
    { id: 'i5_14400f', name: 'Intel Core i5-14400F', series: 'Intel Core i5', socket: 'LGA1700', ramType: 'DDR5', cores: '10C/16T', clock: '4.7 ГГц', tdp: 95, score: 71, price: 6400 },
    { id: 'i5_12400f', name: 'Intel Core i5-12400F', series: 'Intel Core i5', socket: 'LGA1700', ramType: 'DDR4', cores: '6C/12T', clock: '4.4 ГГц', tdp: 65, score: 63, price: 4900 },
    { id: 'i3_12100f', name: 'Intel Core i3-12100F', series: 'Intel Core i5', socket: 'LGA1700', ramType: 'DDR4', cores: '4C/8T', clock: '4.3 ГГц', tdp: 58, score: 51, price: 3300 },
    // Intel Xeon E5 v3/v4 (LGA2011-3)
    { id: 'xeon_2696v4', name: 'Intel Xeon E5-2696 v4', series: 'Intel Xeon E5', socket: 'LGA2011-3', ramType: 'DDR4-ECC', cores: '22C/44T', clock: '3.6 ГГц', tdp: 150, score: 64, price: 3200, used: true },
    { id: 'xeon_2690v4', name: 'Intel Xeon E5-2690 v4', series: 'Intel Xeon E5', socket: 'LGA2011-3', ramType: 'DDR4-ECC', cores: '14C/28T', clock: '3.5 ГГц', tdp: 135, score: 59, price: 1450, used: true },
    { id: 'xeon_2680v4', name: 'Intel Xeon E5-2680 v4', series: 'Intel Xeon E5', socket: 'LGA2011-3', ramType: 'DDR4-ECC', cores: '14C/28T', clock: '3.3 ГГц', tdp: 120, score: 56, price: 950, used: true },
    { id: 'xeon_2697v3', name: 'Intel Xeon E5-2697 v3', series: 'Intel Xeon E5', socket: 'LGA2011-3', ramType: 'DDR4-ECC', cores: '14C/28T', clock: '3.6 ГГц', tdp: 145, score: 57, price: 1250, used: true },
    { id: 'xeon_2666v3', name: 'Intel Xeon E5-2666 v3', series: 'Intel Xeon E5', socket: 'LGA2011-3', ramType: 'DDR4-ECC', cores: '10C/20T', clock: '3.5 ГГц', tdp: 135, score: 55, price: 890, used: true },
    { id: 'xeon_2650v4', name: 'Intel Xeon E5-2650 v4', series: 'Intel Xeon E5', socket: 'LGA2011-3', ramType: 'DDR4-ECC', cores: '12C/24T', clock: '2.9 ГГц', tdp: 105, score: 48, price: 650, used: true }
  ],

  gpu: [
    // NVIDIA RTX 50
    { id: 'rtx_5090', name: 'NVIDIA GeForce RTX 5090 32GB', series: 'RTX 50 Series', brand: 'nvidia', fans: 3, len: 336, slots: 3.5, tdp: 575, vram: '32GB GDDR7', score: 100, price: 198000, color: '#76b900' },
    { id: 'rtx_5080', name: 'NVIDIA GeForce RTX 5080 16GB', series: 'RTX 50 Series', brand: 'nvidia', fans: 3, len: 315, slots: 3.0, tdp: 360, vram: '16GB GDDR7', score: 86, price: 98000, color: '#76b900' },
    { id: 'rtx_5070ti', name: 'NVIDIA GeForce RTX 5070 Ti 16GB', series: 'RTX 50 Series', brand: 'nvidia', fans: 3, len: 305, slots: 2.8, tdp: 300, vram: '16GB GDDR7', score: 78, price: 76500, color: '#76b900' },
    { id: 'rtx_5070', name: 'NVIDIA GeForce RTX 5070 12GB', series: 'RTX 50 Series', brand: 'nvidia', fans: 2, len: 245, slots: 2.2, tdp: 250, vram: '12GB GDDR7', score: 69, price: 48500, color: '#76b900' },
    { id: 'rtx_5060ti', name: 'NVIDIA GeForce RTX 5060 Ti 16GB', series: 'RTX 50 Series', brand: 'nvidia', fans: 2, len: 240, slots: 2.0, tdp: 180, vram: '16GB GDDR7', score: 57, price: 34500, color: '#76b900' },
    { id: 'rtx_5060', name: 'NVIDIA GeForce RTX 5060 8GB', series: 'RTX 50 Series', brand: 'nvidia', fans: 2, len: 225, slots: 2.0, tdp: 150, vram: '8GB GDDR7', score: 49, price: 26500, color: '#76b900' },
    // NVIDIA RTX 40 / 30 / GTX
    { id: 'rtx_4070s', name: 'NVIDIA GeForce RTX 4070 SUPER 12GB', series: 'RTX 40 / 30', brand: 'nvidia', fans: 3, len: 295, slots: 2.5, tdp: 220, vram: '12GB GDDR6X', score: 66, price: 38500, color: '#76b900' },
    { id: 'rtx_4060', name: 'NVIDIA GeForce RTX 4060 8GB', series: 'RTX 40 / 30', brand: 'nvidia', fans: 2, len: 220, slots: 2.0, tdp: 115, vram: '8GB GDDR6', score: 44, price: 19500, color: '#76b900' },
    { id: 'rtx_3070', name: 'NVIDIA GeForce RTX 3070 8GB', series: 'RTX 40 / 30', brand: 'nvidia', fans: 3, len: 285, slots: 2.4, tdp: 220, vram: '8GB GDDR6', score: 48, price: 12500, used: true, color: '#76b900' },
    { id: 'rtx_3060', name: 'NVIDIA GeForce RTX 3060 12GB', series: 'RTX 40 / 30', brand: 'nvidia', fans: 2, len: 235, slots: 2.0, tdp: 170, vram: '12GB GDDR6', score: 39, price: 11900, color: '#76b900' },
    { id: 'gtx_1660s', name: 'NVIDIA GeForce GTX 1660 SUPER 6GB', series: 'RTX 40 / 30', brand: 'nvidia', fans: 2, len: 215, slots: 2.0, tdp: 125, vram: '6GB GDDR6', score: 27, price: 5400, used: true, color: '#76b900' },
    // AMD Radeon RX 9000 / 7000
    { id: 'rx_9070xt', name: 'AMD Radeon RX 9070 XT 16GB', series: 'Radeon RX 9000/7000', brand: 'amd', fans: 3, len: 312, slots: 2.8, tdp: 304, vram: '16GB GDDR6', score: 77, price: 52900, color: '#ff3d47' },
    { id: 'rx_9070', name: 'AMD Radeon RX 9070 16GB', series: 'Radeon RX 9000/7000', brand: 'amd', fans: 3, len: 290, slots: 2.5, tdp: 220, vram: '16GB GDDR6', score: 68, price: 42500, color: '#ff3d47' },
    { id: 'rx_9060xt', name: 'AMD Radeon RX 9060 XT 16GB', series: 'Radeon RX 9000/7000', brand: 'amd', fans: 2, len: 240, slots: 2.0, tdp: 170, vram: '16GB GDDR6', score: 54, price: 31500, color: '#ff3d47' },
    { id: 'rx_7800xt', name: 'AMD Radeon RX 7800 XT 16GB', series: 'Radeon RX 9000/7000', brand: 'amd', fans: 3, len: 300, slots: 2.6, tdp: 263, vram: '16GB GDDR6', score: 62, price: 27500, color: '#ff3d47' },
    { id: 'rx_7600', name: 'AMD Radeon RX 7600 8GB', series: 'Radeon RX 9000/7000', brand: 'amd', fans: 2, len: 225, slots: 2.0, tdp: 165, vram: '8GB GDDR6', score: 42, price: 17500, color: '#ff3d47' },
    // AMD Radeon RX 5000 / 6000 (включая PowerColor Dual Fan!)
    { id: 'rx_6700xt', name: 'AMD Radeon RX 6700 XT 12GB', series: 'RX 5000 / 6000', brand: 'amd', fans: 2, len: 265, slots: 2.2, tdp: 230, vram: '12GB GDDR6', score: 49, price: 10900, used: true, color: '#ff3d47' },
    { id: 'rx_6600', name: 'AMD Radeon RX 6600 8GB', series: 'RX 5000 / 6000', brand: 'amd', fans: 2, len: 215, slots: 2.0, tdp: 132, vram: '8GB GDDR6', score: 38, price: 9900, color: '#ff3d47' },
    { id: 'rx_5700xt_pc_dual', name: 'PowerColor Radeon RX 5700 XT Dual Fan 8GB', series: 'RX 5000 / 6000', brand: 'amd', fans: 2, len: 230, slots: 2.0, tdp: 225, vram: '8GB GDDR6', score: 43, price: 6400, used: true, color: '#ff3d47' },
    { id: 'rx_5700xt_reddragon', name: 'PowerColor Red Dragon RX 5700 XT 8GB (2 кулера)', series: 'RX 5000 / 6000', brand: 'amd', fans: 2, len: 240, slots: 2.1, tdp: 225, vram: '8GB GDDR6', score: 44, price: 6700, used: true, color: '#ff3d47' },
    { id: 'rx_5700xt_nitro', name: 'Sapphire Nitro+ RX 5700 XT 8GB (3 кулера)', series: 'RX 5000 / 6000', brand: 'amd', fans: 3, len: 306, slots: 2.5, tdp: 240, vram: '8GB GDDR6', score: 45, price: 7300, used: true, color: '#ff3d47' },
    { id: 'rx_5600xt', name: 'AMD Radeon RX 5600 XT 6GB', series: 'RX 5000 / 6000', brand: 'amd', fans: 2, len: 225, slots: 2.0, tdp: 150, vram: '6GB GDDR6', score: 34, price: 5400, used: true, color: '#ff3d47' },
    { id: 'rx_580', name: 'AMD Radeon RX 580 8GB Sapphire Pulse', series: 'RX 5000 / 6000', brand: 'amd', fans: 2, len: 230, slots: 2.0, tdp: 185, vram: '8GB GDDR5', score: 22, price: 2950, used: true, color: '#ff3d47' },
    // Intel Arc
    { id: 'arc_b580', name: 'Intel Arc B580 12GB Limited Edition', series: 'Intel Arc', brand: 'intel', fans: 2, len: 272, slots: 2.0, tdp: 190, vram: '12GB GDDR6', score: 47, price: 16900, color: '#00a8ff' }
  ],

  mb: [
    { id: 'mb_x99_qd4', name: 'Huananzhi X99-QD4 (LGA2011-3, 4-кан. DDR4)', series: 'LGA2011-3 (X99)', socket: 'LGA2011-3', ramType: 'DDR4-ECC', form: 'mATX', score: 65, price: 2450 },
    { id: 'mb_x99_tf', name: 'Huananzhi X99-TF Gaming (LGA2011-3, VRM кулер)', series: 'LGA2011-3 (X99)', socket: 'LGA2011-3', ramType: 'DDR4-ECC', form: 'ATX', score: 75, price: 3650 },
    { id: 'mb_x99_pr9', name: 'Machinist X99-PR9 (LGA2011-3, M.2 NVMe)', series: 'LGA2011-3 (X99)', socket: 'LGA2011-3', ramType: 'DDR4-ECC', form: 'mATX', score: 60, price: 1950 },
    { id: 'mb_b550', name: 'MSI B550-A PRO (AM4, PCIe 4.0, M.2)', series: 'AM4', socket: 'AM4', ramType: 'DDR4', form: 'ATX', score: 78, price: 4450 },
    { id: 'mb_b450', name: 'Gigabyte B450M DS3H V2 (AM4)', series: 'AM4', socket: 'AM4', ramType: 'DDR4', form: 'mATX', score: 64, price: 3390 },
    { id: 'mb_b650', name: 'MSI PRO B650-S WIFI (AM5, DDR5, Wi-Fi 6E)', series: 'AM5', socket: 'AM5', ramType: 'DDR5', form: 'ATX', score: 85, price: 6700 },
    { id: 'mb_x870', name: 'ASUS TUF GAMING X870-PLUS WIFI (AM5, PCIe 5.0)', series: 'AM5', socket: 'AM5', ramType: 'DDR5', form: 'ATX', score: 96, price: 13400 },
    { id: 'mb_b760_d4', name: 'ASUS PRIME B760M-A D4 (LGA1700, DDR4)', series: 'LGA1700', socket: 'LGA1700', ramType: 'DDR4', form: 'mATX', score: 72, price: 5100 },
    { id: 'mb_b760_d5', name: 'MSI PRO B760-P WIFI DDR5 (LGA1700)', series: 'LGA1700', socket: 'LGA1700', ramType: 'DDR5', form: 'ATX', score: 82, price: 6900 },
    { id: 'mb_z790', name: 'MSI MAG Z790 TOMAHAWK WIFI (LGA1700, DDR5)', series: 'LGA1700', socket: 'LGA1700', ramType: 'DDR5', form: 'ATX', score: 95, price: 10450 },
    { id: 'mb_z890', name: 'Gigabyte Z890 EAGLE WIFI7 (LGA1851, DDR5)', series: 'LGA1851', socket: 'LGA1851', ramType: 'DDR5', form: 'ATX', score: 94, price: 11900 }
  ],

  ram: [
    { id: 'ram_ecc_16', name: '16GB (2x8GB) DDR4 ECC REG 2133/2400 МГц (для X99)', series: 'DDR4 ECC (Xeon)', ramType: 'DDR4-ECC', sticks: 2, score: 58, price: 1390, used: true },
    { id: 'ram_ecc_32', name: '32GB (4x8GB) DDR4 ECC REG 4-канал (для X99)', series: 'DDR4 ECC (Xeon)', ramType: 'DDR4-ECC', sticks: 4, score: 72, price: 2890, used: true },
    { id: 'ram_d4_16', name: 'Kingston Fury Beast 16GB (2x8GB) DDR4-3200', series: 'DDR4', ramType: 'DDR4', sticks: 2, score: 68, price: 3100 },
    { id: 'ram_d4_32', name: 'G.Skill Ripjaws V 32GB (2x16GB) DDR4-3600', series: 'DDR4', ramType: 'DDR4', sticks: 2, score: 76, price: 5600 },
    { id: 'ram_d5_32', name: 'Kingston Fury Beast RGB 32GB (2x16GB) DDR5-6000 CL30', series: 'DDR5', ramType: 'DDR5', sticks: 2, score: 90, price: 21900 },
    { id: 'ram_d5_64', name: 'G.Skill Trident Z5 RGB 64GB (2x32GB) DDR5-6400', series: 'DDR5', ramType: 'DDR5', sticks: 2, score: 96, price: 42900 }
  ],

  ssd: [
    { id: 'ssd_512', name: 'Kingston NV2 500GB NVMe PCIe 4.0', series: '500 ГБ', score: 65, price: 2690 },
    { id: 'ssd_1tb', name: 'Kingston KC3000 1TB NVMe PCIe 4.0 (7000 МБ/с)', series: '1 ТБ', score: 88, price: 8990 },
    { id: 'ssd_2tb', name: 'Samsung 990 PRO 2TB NVMe PCIe 4.0 (7450 МБ/с)', series: '2 ТБ+', score: 98, price: 16900 }
  ],

  cooler: [
    { id: 'cool_se214', name: 'ID-COOLING SE-214-XT ARGB (Башня 180 Вт)', series: 'Башенный кулер', type: 'air', tdpCap: 180, score: 70, price: 1190 },
    { id: 'cool_ak620', name: 'DeepCool AK620 ZERO DARK (2-секц. башня 260 Вт)', series: 'Башенный кулер', type: 'air', tdpCap: 260, score: 88, price: 2990 },
    { id: 'cool_aio240', name: 'Arctic Liquid Freezer III 240 A-RGB (СЖО 240мм)', series: 'СЖО (Водянка)', type: 'aio240', tdpCap: 300, score: 92, price: 3890 },
    { id: 'cool_aio360', name: 'Arctic Liquid Freezer III 360 A-RGB (СЖО 360мм)', series: 'СЖО (Водянка)', type: 'aio360', tdpCap: 380, score: 99, price: 4790 }
  ],

  psu: [
    { id: 'psu_600', name: 'Chieftec Proton 600W 80+ Bronze', series: '600-650 Вт', watts: 600, score: 70, price: 2790 },
    { id: 'psu_750', name: 'MSI MAG A750GL PCIE5 750W 80+ Gold Modular', series: '750-850 Вт', watts: 750, score: 88, price: 5699 },
    { id: 'psu_850', name: 'be quiet! Pure Power 12 M 850W 80+ Gold ATX 3.1', series: '750-850 Вт', watts: 850, score: 93, price: 6490 },
    { id: 'psu_1000', name: 'ASUS ROG Strix 1000W Gold Aura Edition ATX 3.1', series: '1000+ Вт', watts: 1000, score: 99, price: 10900 }
  ],

  case: [
    { id: 'case_montech', name: 'Montech AIR 100 ARGB Black (Mesh, 4 кулера)', series: 'Mesh Airflow', style: 'mesh', score: 82, price: 2790, maxGpu: 330, rad: 240 },
    { id: 'case_nzxt', name: 'NZXT H6 Flow RGB Black (Аквариум панорама)', series: 'Аквариум', style: 'aquarium', score: 94, price: 5990, maxGpu: 365, rad: 360 },
    { id: 'case_lianli', name: 'Lian Li O11 Vision Chrome (3 стекла)', series: 'Аквариум', style: 'aquarium', score: 98, price: 8790, maxGpu: 455, rad: 360 }
  ]
};

const PRESETS = [
  {
    name: '1. Народный Xeon + RX 5700 XT',
    sub: '14 ядер · 32GB ECC · 2 кулера GPU',
    build: { cpu: 'xeon_2680v4', gpu: 'rx_5700xt_pc_dual', mb: 'mb_x99_qd4', ram: 'ram_ecc_32', ssd: 'ssd_512', cooler: 'cool_se214', psu: 'psu_600', case: 'case_montech' }
  },
  {
    name: '2. Оптимальный FullHD',
    sub: 'Ryzen 5 5600 + RTX 4060',
    build: { cpu: 'r5_5600', gpu: 'rtx_4060', mb: 'mb_b550', ram: 'ram_d4_16', ssd: 'ssd_1tb', cooler: 'cool_se214', psu: 'psu_600', case: 'case_montech' }
  },
  {
    name: '3. Игровой 2K Хит',
    sub: 'i5-14600K + RX 9070 XT',
    build: { cpu: 'i5_14600k', gpu: 'rx_9070xt', mb: 'mb_z790', ram: 'ram_d5_32', ssd: 'ssd_1tb', cooler: 'cool_ak620', psu: 'psu_850', case: 'case_nzxt' }
  },
  {
    name: '4. Ультра 4K Монстр',
    sub: 'Ryzen 7 9800X3D + RTX 5090',
    build: { cpu: 'r7_9800x3d', gpu: 'rtx_5090', mb: 'mb_x870', ram: 'ram_d5_64', ssd: 'ssd_2tb', cooler: 'cool_aio360', psu: 'psu_1000', case: 'case_lianli' }
  }
];

const GAMES = [
  { name: 'GTA VI (High/Ultra)', base: 68, gpuW: 0.72, cpuW: 0.28 },
  { name: 'S.T.A.L.K.E.R. 2: Heart of Chornobyl', base: 64, gpuW: 0.68, cpuW: 0.32 },
  { name: 'Cyberpunk 2077 (Ultra)', base: 78, gpuW: 0.78, cpuW: 0.22 },
  { name: 'Counter-Strike 2 (High)', base: 290, gpuW: 0.45, cpuW: 0.55 },
  { name: 'Call of Duty: Warzone', base: 135, gpuW: 0.62, cpuW: 0.38 },
  { name: 'Red Dead Redemption 2', base: 96, gpuW: 0.76, cpuW: 0.24 },
  { name: 'Ведьмак 3 Next-Gen', base: 88, gpuW: 0.75, cpuW: 0.25 },
  { name: 'Fortnite (Epic / DX12)', base: 145, gpuW: 0.60, cpuW: 0.40 },
  { name: 'Kingdom Come: Deliverance II', base: 82, gpuW: 0.66, cpuW: 0.34 },
  { name: 'Blender 4.3 Render (балл)', base: 4200, gpuW: 0.82, cpuW: 0.18, isScore: true },
  { name: 'Cinebench R24 Multi (балл)', base: 1650, gpuW: 0.05, cpuW: 0.95, isScore: true }
];
