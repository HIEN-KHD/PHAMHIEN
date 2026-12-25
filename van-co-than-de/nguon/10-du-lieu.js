/* ===== Dữ liệu: mỗi câu kèm vị trí chương trong mục lục nguồn =====
   Trục x: tây (−, phía Địa Ngục) sang đông (+, phía Thiên Đình). Trục z: bắc (−) xuống nam (+).
   3D và sơ đồ 2D cùng đọc bảng này nên bố cục luôn giống nhau. */
const TG = [
  { id: 'thiendinh', ten: 'Thiên Đình giới', nhom: 'thien', x: 190, y: 0, z: 0, r: 15, xa: 92, loai: 'Trung tâm vũ trụ Thiên Đình', canh: 'thiendinh',
    tt: [['Được gọi là trái tim của vạn giới, bốn phía có Thiên Hà hình vòng bao quanh.', 1428], ['Bất Chu sơn là đệ nhất thần sơn của Tây Ngưu Hạ Châu, dưới chân núi có Không Gian Thần Điện.', 3638], ['Thiên Cung có bốn vị Chiến Thần trấn giữ bốn mặt thần sơn.', 4460]],
    mh: ['Hình cầu, vị trí biển và đất liền trên mặt cầu.'] },
  { id: 'thienha', ten: 'Thiên Hà và Công Đức tinh', nhom: 'thien', x: 190, y: 4, z: 39, r: 7, xa: 46, loai: 'Sông vòng quanh Thiên Đình', canh: 'thienha',
    tt: [['Thiên Hà rộng chừng vạn dặm, là nước Nhược Thủy, không có đáy sông. Các hành tinh nổi hai bên bờ làm đê.', 1428], ['Công Đức tinh ở bờ Thiên Hà, không phải hình cầu mà là một cầu thang 8.940 bậc, ứng với 8.940 thế giới, cao 8.940 dặm.', 1428]],
    mh: ['Vị trí Công Đức tinh trên vòng sông.'] },
  { id: 'chanly', ten: 'Chân Lý Thiên Vực', nhom: 'thien', x: 232, y: 10, z: -44, r: 9, xa: 48, loai: 'Thánh địa của Chân Lý Thần Điện', canh: 'chanly',
    tt: [['Chân Lý Chi Hải có mười tầng nước biển mười màu khác nhau, giữa hai tầng có màn sáng ngăn cách.', 1590], ['Qua mười tầng biển là ngọn thánh sơn đen kịt Chân Lý Chi Sơn.', 2199], ['Chân Lý Thần Điện cao mấy ngàn dặm.', 2600]],
    mh: ['Vị trí của Thiên Vực này so với Thiên Đình giới.'] },
  { id: 'thienduong', ten: 'Thiên Đường giới', nhom: 'thien', x: 128, y: 6, z: -30, r: 10, xa: 48, loai: 'Thế giới đứng đầu phương Tây', canh: 'thienduong',
    tt: [['Thế giới chủ tể Tây phương vũ trụ.', 1638], ['Thiên Sứ tộc là chủng tộc chính.', 1653], ['Thông Thiên Thần Điện to bằng một hành tinh, tỏa ánh sáng năm màu mấy ngàn dặm.', 3367]],
    mh: ['Màu sắc và địa hình bề mặt.'] },
  { id: 'conlon', ten: 'Côn Lôn giới', nhom: 'thien', x: 134, y: -4, z: 34, r: 10, xa: 48, loai: 'Quê hương Trương Nhược Trần', canh: 'conlon',
    tt: [['Thuộc Tây phương vũ trụ, từng là một trong ba ứng viên chủ tể phương Tây mười vạn năm trước.', 1638], ['Chia năm vực: Đông, Tây, Nam, Bắc và Trung Vực, nối nhau bằng trùng động không gian.', 407], ['Tử Vi cung ở chính giữa Trung Ương Hoàng Thành, trải dài 500 dặm.', 2213], ['Trương Nhược Trần là con trai Minh Đế, chết dưới tay Trì Dao rồi tỉnh lại sau 800 năm.', 1]],
    mh: ['Hình cầu và đường bờ biển.'] },
  { id: 'phatgioi', ten: 'Tây Thiên Phật Giới', nhom: 'thien', x: 106, y: 14, z: 6, r: 6.5, xa: 34, loai: 'Thế giới Phật môn phương Tây', canh: null,
    tt: [['Từng là một trong ba ứng viên chủ tể phương Tây, cùng Thiên Đường giới và Côn Lôn giới.', 1638], ['Ngàn ngôi chùa cùng dâng cột sáng, Kinh Cai bảo điện ở trung tâm.', 4470]], mh: ['Vị trí chính xác trong Tây phương vũ trụ.'] },
  { id: 'quanghan', ten: 'Quảng Hàn giới', nhom: 'thien', x: 160, y: -10, z: 74, r: 7.5, xa: 40, loai: 'Thế giới của Nguyệt Thần', canh: 'quanghan',
    tt: [['Đứng thứ tư từ dưới lên trên bậc thang Công Đức tinh.', 1428], ['Nguyệt Thần sơn là dãy núi hình trăng khuyết dài hơn 300 dặm, nổi cao vạn trượng, toàn bộ bằng thánh thạch và ngọc.', 1436], ['Quảng Hàn Thần Cung nằm trên núi, sương mù bao quanh.', 1436]],
    mh: ['Vị trí trong vũ trụ.'] },
  { id: 'banco', ten: 'Bàn Cổ giới', nhom: 'thien', x: 276, y: 2, z: 4, r: 10, xa: 48, loai: 'Thế giới đứng đầu phương Đông', canh: null, tt: [['Thế giới chủ tể Đông phương vũ trụ của Thiên Đình.', 1638]], mh: ['Hình dáng bề mặt. Nguồn đã đọc chưa có đoạn tả cảnh nên không mở cổng.'] },
  { id: 'yeuthan', ten: 'Yêu Thần giới', nhom: 'thien', x: 206, y: -4, z: 112, r: 10, xa: 48, loai: 'Thế giới đứng đầu phương Nam', canh: null, tt: [['Thế giới chủ tể Nam phương vũ trụ của Thiên Đình.', 1638]], mh: ['Hình dáng bề mặt. Nguồn đã đọc chưa có đoạn tả cảnh nên không mở cổng.'] },
  { id: 'vankhu', ten: 'Vạn Khư giới', nhom: 'thien', x: 186, y: 4, z: -104, r: 10, xa: 48, loai: 'Thế giới đứng đầu phương Bắc', canh: null, tt: [['Thế giới chủ tể Bắc phương vũ trụ của Thiên Đình.', 1638]], mh: ['Hình dáng bề mặt. Nguồn đã đọc chưa có đoạn tả cảnh nên không mở cổng.'] },
  { id: 'truongthanh', ten: 'Bắc Trạch Trường Thành', nhom: 'khac', x: 190, y: 6, z: -182, r: 16, xa: 86, loai: 'Di tích tiền sử cực bắc', canh: 'truongthanh',
    tt: [['Một trong năm di tích tiền sử, đi từ Bắc Cực chủ tinh của Bắc phương vũ trụ qua hư không vô tận mới tới.', 3209], ['Tường đen đứt gãy, có đoạn chừng mười dặm, có đoạn mấy chục vạn dặm, chạy theo hướng đông tây không thấy điểm cuối.', 3209], ['Có phong hỏa đài hình tế đàn và những ngôi sao khoét rỗng làm pháo đài.', 3209]], mh: ['Số đoạn tường và khoảng cách giữa các đoạn.'] },

  { id: 'vodinh', ten: 'Vô Định Thần Hải', nhom: 'bien', x: 0, y: -4, z: -150, r: 46, xa: 150, loai: 'Biển giữa Thiên Đình và Địa Ngục', canh: 'vodinh',
    tt: [['Trôi nổi giữa vạn giới Thiên Đình và Địa Ngục giới. Chỗ rộng nhất khoảng 300 tỷ dặm, chỗ hẹp nhất hơn 100 tỷ dặm.', 2729], ['Lớn hơn mấy trăm đại thế giới gộp lại.', 2729], ['Bờ biển do các hành tinh chất chồng mà thành, trên đó có thánh thành và pháo đài.', 2729]], mh: ['Đường bờ và số đảo.'] },
  { id: 'bachtoc', ten: 'Bách Tộc Vương Thành', nhom: 'bien', x: 0, y: 4, z: -72, r: 11, xa: 50, loai: 'Thành ở biên giới hai phe', canh: 'bachtoc',
    tt: [['Nằm giữa Vô Định Thần Hải ở phía bắc và Hắc Ám Đại Tam Giác ở phía nam.', 2898], ['Quan Vân Trận Tháp ở chính giữa thành, đúc bằng Vũ Kim, 36 tầng, cao 3.600 trượng.', 3158], ['Thần Tước nhai là trục chính, dài hơn 2.000 dặm, lát ngọc.', 3158]], mh: ['Hình dáng nền thành nổi trong vũ trụ.'] },
  { id: 'tamgiac', ten: 'Hắc Ám Đại Tam Giác', nhom: 'bien', x: 2, y: 0, z: -4, r: 34, xa: 118, loai: 'Tinh vực tối', canh: null,
    tt: [['Phía bắc gần Dạ Xoa tộc và Bách Tộc Vương Thành. Tây nam là Tu La Tinh Trụ giới. Đông nam có Thiên Sơ văn minh, Thiên Tinh văn minh.', 2595], ['Một vị Đại Thánh bay dọc rìa hơn ngàn năm chưa tới cuối. Vào trong là mất phương hướng.', 2595]], mh: ['Hình ba cạnh dựng theo tên gọi.'] },
  { id: 'kiemgioi', ten: 'Kiếm Giới', nhom: 'bien', x: 8, y: 2, z: -8, r: 6, xa: 34, loai: 'Thế giới ẩn trong Hắc Ám Đại Tam Giác', canh: 'kiemgioi',
    tt: [['Ẩn trong một vùng tối kỳ dị của Hắc Ám Đại Tam Giác.', 3142], ['Có năm tòa đại lục đặt tên theo Ngũ Hành, trong đó có Thanh Mộc và Thương Kim đại lục.', 3148], ['Đạo cung ở trên Huyền Không đảo dài ngàn dặm, thánh mộc san sát.', 3148]], mh: ['Hình cầu và vị trí chính xác bên trong tinh vực.'] },
  { id: 'tinhhoan', ten: 'Tinh Hoàn Thiên', nhom: 'bien', x: -16, y: 2, z: 74, r: 7, xa: 40, loai: 'Đại thế giới trung lập', canh: 'tinhhoan',
    tt: [['Đại thế giới trung lập cổ xưa, nơi từng sinh ra một vị Thiên Tôn.', 2898], ['Từ đây nhìn về đông, tinh vân của Hải Thạch Tinh Ổ dày đặc màu xanh tím như biển.', 2898], ['Có Thần Nữ Đệ Nhất thành, tường đá khổng lồ vươn tới trời.', 2901]], mh: ['Vòng sao bao quanh.'] },
  { id: 'tinho', ten: 'Hải Thạch Tinh Ổ', nhom: 'bien', x: 30, y: 0, z: 116, r: 28, xa: 104, loai: 'Tinh vân được xem là khởi nguồn vũ trụ', canh: 'tinhthien',
    tt: [['Ngăn giữa Nam phương vũ trụ của Thiên Đình và Hoàng Tuyền Tinh Hà.', 2898], ['Tinh Thiên nhai là khối đá hình vách núi cao hàng triệu dặm, lớn hơn sao thường.', 2997], ['Tinh Thiên nhai lớn hơn một triệu hành tinh có sự sống cộng lại.', 4072]], mh: ['Các khối đá nhỏ rải quanh.'] },
  { id: 'thienso', ten: 'Thiên Sơ văn minh', nhom: 'bien', x: 62, y: -2, z: 44, r: 7.5, xa: 40, loai: 'Văn minh cổ phía đông nam tinh vực tối', canh: 'thienso',
    tt: [['Hơn bảy phần mười là biển, có chín đại lục đặt tên theo Cửu Cung và vô số đảo.', 3038], ['Nằm phía đông nam Hắc Ám Đại Tam Giác.', 2595]], mh: ['Hình dáng từng đại lục.'] },

  { id: 'tula', ten: 'Tu La Tinh Trụ giới', nhom: 'dia', x: -58, y: 0, z: 46, r: 13, xa: 84, loai: 'Đất tổ của Tu La tộc', canh: 'tula',
    tt: [['Một cây trụ đứng giữa vũ trụ, cao không đo được, có chín tầng mây.', 3014], ['Đất màu đỏ sẫm, xương trắng.', 3014], ['Nằm phía tây nam Hắc Ám Đại Tam Giác.', 2595]], mh: ['Chiều cao và bề ngang của trụ.'] },
  { id: 'hoangtuyen', ten: 'Hoàng Tuyền Tinh Hà', nhom: 'dia', x: -84, y: 0, z: -30, r: 16, xa: 92, loai: 'Dòng sông sao và 18 Quỷ Môn quan', canh: 'hoangtuyen',
    tt: [['Dòng sông sao màu vàng mênh mông vắt ngang vũ trụ, các ngôi sao như những hòn đảo.', 1170], ['Mười tám Quỷ Môn quan sừng sững trong tinh không, phải đánh qua từng tầng mới vào được Địa Ngục.', 1169]], mh: ['Đường cong của dòng sông và khoảng cách giữa các cửa.'] },
  { id: 'vanmenh', ten: 'Vận Mệnh Thần Vực', nhom: 'dia', x: -192, y: 0, z: 0, r: 15, xa: 96, loai: 'Thành thần trên ngọn Thế Giới Thụ ở giữa', canh: 'vanmenh',
    tt: [['Vô Quy sâm lâm là tinh vân sáu màu rộng chừng một năm ánh sáng, có ba cây Thế Giới Thụ. Mỗi chiếc lá là một thế giới.', 2263], ['Vận Mệnh Thần Vực ở trên ngọn cây giữa.', 2263], ['Vận Mệnh Thần Sơn có mười hai thần cung, mỗi cung chiếm ngàn dặm.', 3186]], mh: ['Số cành và số lá của cây.'] },
  { id: 'phongdo', ten: 'Phong Đô', nhom: 'dia', x: -204, y: -2, z: -56, r: 13, xa: 88, loai: 'Thành thần trên Thế Giới Thụ thứ hai', canh: null,
    tt: [['Một trong ba thành thần trên ngọn Thế Giới Thụ ở Vô Quy sâm lâm.', 2263], ['Về sau cây Thế Giới Thụ của Phong Đô bén rễ ở lưu vực Tam Đồ Hà, như một ngọn hải đăng.', 3841]], mh: ['Nằm bên trái hay bên phải cây giữa. Muốn vào cảnh, chọn Vô Thường Quỷ Thành.'] },
  { id: 'diemla', ten: 'Diêm La Thiên Ngoại Thiên', nhom: 'dia', x: -204, y: 2, z: 56, r: 13, xa: 88, loai: 'Thành thần trên Thế Giới Thụ thứ ba', canh: null, tt: [['Một trong ba thành thần trên ngọn Thế Giới Thụ ở Vô Quy sâm lâm.', 2263]], mh: ['Nằm bên trái hay bên phải cây giữa. Chưa có đoạn tả cảnh nên không mở cổng.'] },
  { id: 'vothuong', ten: 'Vô Thường Quỷ Thành', nhom: 'dia', x: -136, y: -2, z: 104, r: 9, xa: 50, loai: 'Thành quỷ bên Tam Đồ Hà', canh: 'vothuong',
    tt: [['Nguy nga như ngọn thần sơn đen hình vuông, đứng ở khúc ngoặt của Tam Đồ Hà.', 3841], ['Tam Đồ Hà tỏa nhánh khắp vũ trụ như rễ cây.', 3821], ['Thành trấn áp Bản Nguyên Thần Điện.', 3830]], mh: ['Vị trí khúc ngoặt trên bản đồ.'] },

  { id: 'hacam', ten: 'Hắc Ám Chi Uyên', nhom: 'khac', x: -130, y: -26, z: -128, r: 20, xa: 88, loai: 'Vực tối tiền sử', canh: 'hacam',
    tt: [['Một trong năm di tích tiền sử.', 3209], ['Trong vực có các đại lục không gian tối, dài từ mấy trăm tới mấy chục vạn dặm, xếp như bậc thang đi xuống.', 2811], ['Có Tam Hà Thất Lĩnh, trong đó có Quang Diễm Hà và Bá lĩnh.', 4474], ['Cuối truyện, nơi này trở thành Thái Cổ Đạo.', 4619]], mh: ['Vị trí trong vũ trụ.'] },
  { id: 'thangioi', ten: 'Thần giới', nhom: 'khac', x: 60, y: 86, z: -92, r: 13, xa: 72, loai: 'Thế giới trong sương', canh: 'thangioi',
    tt: [['Bị sương mù che phủ, có Võ Quyền Thần Thụ và Thiên Địa Tế Đàn, dùng Thần Võ Ấn Ký chi phối vũ trụ.', 4470], ['Người tu luyện phải tế trời đất, mở cửa Thần giới để nhận Thần Võ Ấn Ký.', 3669], ['Cuối truyện, các mảnh của Thần giới hợp thành Thiên Thần giới.', 4621]], mh: ['Vị trí ở phía trên cao.'] },
  { id: 'lyhan', ten: 'Ly Hận Thiên', nhom: 'khac', x: -72, y: 74, z: 100, r: 13, xa: 68, loai: 'Thế giới nhiều tầng sát bên thế giới thực', canh: null,
    tt: [['Thế giới nhiều màu, nhiều tầng, kề sát thế giới thực và thế giới hư vô.', 3356], ['Một trong năm di tích tiền sử.', 3209]], mh: ['Vị trí phía trên cao. Thật ra nó chồng sát thế giới thực nên không có một điểm đặt cố định.'] },
];
const TG_ID = Object.fromEntries(TG.map(w => [w.id, w]));
const NHOM = { thien: ['Phía Thiên Đình', '#f3c667'], bien: ['Vùng biên giới', '#b7a4e6'], dia: ['Phía Địa Ngục', '#e2793f'], khac: ['Di tích và nơi khác', '#9fc6b0'] };
/* Đường sông dùng chung cho 3D và 2D */
const SONG_HT = [[-58, 178], [-92, 128], [-96, 70], [-80, 20], [-86, -40], [-112, -92], [-104, -150], [-128, -200]];
const TAM_DO = [
  [[-250, 70], [-205, 92], [-160, 84], [-138, 96], [-140, 114], [-112, 122], [-74, 112], [-34, 92], [20, 70], [84, 78], [150, 100], [250, 92]],
  [[-160, 84], [-150, 50], [-122, 18], [-108, -20], [-60, -30], [-34, -62], [20, -96], [92, -92], [150, -66], [230, -70]],
  [[-108, -20], [-140, -52], [-150, -92], [-122, -118]], [[-34, 92], [-30, 130], [-6, 166], [40, 178]], [[84, 78], [96, 40], [92, -8], [112, -52]], [[20, -96], [58, -128], [110, -150], [180, -164]],
];
const CUA_QM = [...Array(18)].map((_, i) => { const k = i / 17; return [lerp(-44, -90, k), lerp(-26, -34, k) + Math.sin(k * 5) * 5]; });
const TUONG_BT = [...Array(23)].map((_, i) => { const k = i / 22; return [lerp(52, 330, k), -182 + Math.sin(k * 7) * 7, .55 + .45 * Math.abs(Math.sin(i * 2.7)), i % 4 === 2]; });
