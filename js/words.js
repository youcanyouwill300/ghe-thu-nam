// Lời dùng chung cho cả năm giao diện. Khác nhau ở bố cục và cách dùng, không khác ở tên gọi, nên đổi giao diện không phải học lại.
const T = {
  rev: 'Bắt đầu ôn', dau: 'Vào đấu tập', boss: 'Quản Thành', home: 'Về trang chính', path: 'Lộ trình', go: 'Vào bài kế tiếp', withP: n => `Đấu tập với ${n}`,
  start: 'Bắt đầu', nx: 'Tiếp', see: ['Nhìn trước, đoán trước', 'Chưa đọc gì cả. Hình này đang nói chuyện gì? Tự trả lời trong đầu rồi hãy đi tiếp.'], seen: 'Đã đoán, đi tiếp', idea: 'Chuyện gì đang xảy ra', core: 'Cốt lõi', use: 'Đem ra dùng', drill: 'Vào phần luyện',
  cold: 'Vào cảnh trước khi học. Câu này không tính điểm, cứ theo bản năng.', close: 'Trước khi kết thúc', end: 'Hoàn thành bài', pts: 'điểm', giua: 'Đi được nửa đường rồi.',
  full: ['Hôm nay đủ năm bài.', 'Bài thứ sáu mở lại vào ngày mai. Năm điều vừa học cần thời gian để đem ra dùng, đó là phần có giá trị nhất.'],
  ask: 'Học nữa, hay nghỉ?', askFull: 'Đủ năm bài. Nghỉ thôi.', more: 'Học tiếp', rest: 'Nghỉ', other: 'Chọn môn khác', bye: 'Hẹn bạn ngày mai.',
  say: ['Hiểu rồi. Nhưng hiểu chưa phải là nhớ: vài ngày nữa sẽ có thẻ hỏi lại.', 'Nắm được khung, còn hở vài chỗ. Thẻ ôn sẽ hỏi lại sớm.', 'Bài này chưa vào hẳn. Mai bạn sẽ gặp lại nó, nhớ ra được lúc đó mới là học.'],
  on: { none: 'Chưa có gì sắp quên.', full: 'Hôm nay ôn đủ rồi.', done: (a, b) => `Nhớ ngay ${a}/${b} thẻ.`, dunno: 'Không nhớ', flip: 'Xem đáp án' },
  sp: { h: 'Đấu tập', p: 'AI đóng vai người thật, có động cơ giấu kín và phương án riêng. Không có đáp án sẵn. Xong ván, giáo sư mổ lại từng câu.', stop: 'Dừng và chấm', win: 'Thắng khi', turn: 'Những câu làm đổi thế', hid: 'Điều họ giấu', re: 'Đấu lại, đổi kiểu người' },
  di: { h: 'Nhật ký', t: ['Từng ngày', 'Trí nhớ', 'Góp ý', 'Đính chính', 'Sao lưu'] }, ms: 'Việc ngoài đời đang chờ bạn kể lại', tell: 'Kể lại',
};
export const W = () => T;
