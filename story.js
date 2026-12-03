// ============================================================
//  THE SILENT HOUSE — Hồ sơ Lệ Chi Viên
//  Toàn bộ văn bản cốt truyện. [SỬ] = có cơ sở sử liệu, [HƯ CẤU] = sáng tạo.
// ============================================================

export const CHAPTERS = {
  1: { num: 'CHƯƠNG I', title: 'KHO VĂN THƯ', text: 'Mùa thu năm Nhâm Tuất, 1442.\nKinh thành lặng đi như vừa nuốt xuống một tiếng thét.' },
  2: { num: 'CHƯƠNG II', title: 'NGÔI NHÀ IM LẶNG', text: 'Ba ngày sau.\nMột căn nhà bị niêm phong, nơi không còn nghe thấy tiếng côn trùng.' },
  3: { num: 'CHƯƠNG III', title: 'LỆ CHI VIÊN', text: 'Đêm cuối cùng.\nVườn vải, mặt hồ, và trang giấy bị cắt.' }
};

// ---------- Mảnh trang bị cắt (tờ 18) ----------
export const FRAGMENTS = [
  { id: 1, text: 'Ngự giá đến vườn vải Đại Lai khi trời đã sẩm. Từ lúc rời Chí Linh, Thánh thể không khỏe: sắc mặt xanh, ho khan, nhiều lần phải dừng kiệu.' },
  { id: 2, text: 'Canh một, quan ngự y vào xem mạch. Mạch loạn, nhưng không thấy dấu hiệu trúng độc. Lời ấy được ghi vào sổ, có ba người cùng nghe.' },
  { id: 3, text: 'Nguyễn Trãi nghỉ ở nhà ngang phía tây, không có mặt trong nội điện. Người được gọi vào hầu là Nguyễn Thị Lộ, theo lệnh. Nàng lui ra trước canh ba; ba người trực ngoài cửa làm chứng.' },
  { id: 4, text: 'Rạng sáng, Hoàng thượng băng. Chưa kịp lập biên bản, đã có lệnh từ trong cung đưa ra: bắt hết người trong vườn, không cần xét hỏi.' },
  { id: 5, text: 'Có lệnh cho thư lại: cắt trang này khỏi hồ sơ, chỉ chép "Vua đột ngột băng ở Lệ Chi Viên". Kẻ chép trang này biết rõ mình đang làm gì. Biết, và vẫn làm.' }
];

// ---------- Hội thoại ----------
export const D = {
  intro1: [
    ['Lâm', 'Năm nay là năm 1442. Ta là thư lại hạng thấp, vừa được điều về kho văn thư cũ của triều đình.'],
    ['Lâm', 'Cả kinh thành đang im lặng một cách lạ lùng. Không ai nhắc đến chuyện vừa xảy ra ở phương Đông. Không ai dám.'],
    ['Lâm', 'Chỉ là một đêm kiểm kê hồ sơ bình thường… ít nhất ta đã nghĩ vậy.']
  ],
  clerk: [
    ['Ông Đỗ', 'Ngươi là Lâm? Ta đợi từ chiều. Vào đi, đóng cửa lại.'],
    ['Ông Đỗ', 'Chuyện này ta chỉ nói một lần. Tập hồ sơ chuyến tuần du miền Đông năm Nhâm Tuất, thiếu mất một trang. Trang ghi đêm cuối ở vườn vải.'],
    ['Lâm', 'Vườn vải… Lệ Chi Viên? Nơi Hoàng thượng…'],
    ['Ông Đỗ', 'Im. Ở đây tường có tai. Cái tên ấy, từ nay không ai được nhắc to.'],
    ['Ông Đỗ', 'Đêm qua có kẻ vào kho. Sổ trực bị cạo mất chữ ký. Ta đã quá tuổi để dám tự xét. Ngươi còn trẻ. Ngươi chưa có gì để mất.'],
    ['Ông Đỗ', 'Đèn dầu đây, cầm lấy. Đọc kỹ, đối chiếu, ghi lại điều chắc chắn. Đừng kết luận từ một dòng chữ. Ta ra ngoài xem tuần canh.'],
    ['Lâm', '"Chưa có gì để mất." Câu đó nghe không giống một lời an ủi.']
  ],
  box: [
    ['Lâm', 'Mảnh giấy dó, mép cắt bằng dao sắc. Nét chữ đúng là của tờ mất tích.'],
    ['Lâm', 'Trên mảnh giấy có vết dấu tay… vẫn còn ẩm. Người cắt nó vừa đi khỏi đây không lâu.'],
    ['Lâm', 'Tờ giấy bị xé thành nhiều mảnh. Có người đã giấu từng mảnh ở những nơi… chúng từng đứng. Nhưng "chúng" là ai?'],
    ['Lâm', 'Dưới mảnh giấy là một tấm biển gỗ: "Nhà ngang bên vườn Đại Lai — niêm phong". Mọi đường đều dẫn về đó.']
  ],
  ch2in: [
    ['Lâm', 'Căn nhà ngang bên vườn Đại Lai, bị triều đình niêm phong sau biến cố. Ba ngày trước, nơi này còn có người ở.'],
    ['Lâm', 'Lạ thật. Quanh đây không có một tiếng côn trùng. Chỉ có sự im lặng… như thể cả khu vườn đang nín thở.']
  ],
  ch2seal: [
    ['Lâm', 'Tờ niêm phong có dấu ấn của triều đình. Nhưng góc giấy đã bị bóc lên rồi dán lại. Có người vào đây trước ta.']
  ],
  ch2hall: [
    ['Lâm', 'Gian chính. Bàn thờ vẫn còn, nhưng nến đã tắt và bát hương nguội lạnh. Ta nên thắp lên. Ánh lửa thờ có thể là chỗ trú an toàn duy nhất ở đây.']
  ],
  ch2incense: [
    ['Lâm', 'Khói hương cuộn lên thẳng đứng, rồi đột ngột gãy ngang, như bị ai đó thổi vào…'],
    ['Lâm', 'Cánh cửa… phía sau ta…'],
    ['Lâm', 'Có thứ gì đó đang ở trong nhà. Nó chỉ đứng yên khi ta nhìn thấy nó. Phải luôn giữ nó trong tầm mắt, và lùi lại thật chậm.']
  ],
  ch2order: [
    ['Lâm', '"Giao thư lại Đỗ thực hiện trong đêm. Việc thành, sẽ được giữ chức quản kho."'],
    ['Lâm', 'Đỗ. Ông ta đã cắt trang giấy ấy. Vậy mà lại trao cho ta chiếc đèn này, bảo ta "đừng kết luận từ một dòng chữ".'],
    ['Lâm', 'Ông ta muốn ta tìm thấy nó, hay muốn ta không bao giờ tìm thấy?']
  ],
  ch2mirror: [
    ['Lâm', 'Trong mặt gương đồng, phía sau vai ta… có một bóng người áo trắng.']
  ],
  ch2done: [
    ['Lâm', 'Bốn mảnh. Cánh cửa hậu đã tự mở, và khu vườn bên kia đang gọi tên ta bằng một giọng nói không có môi.'],
    ['Lâm', 'Mảnh cuối cùng ở Lệ Chi Viên. Nơi mọi chuyện bắt đầu.']
  ],
  ch3in: [
    ['Lâm', 'Lệ Chi Viên. Vườn vải trải dài trong sương, từng hàng cây cúi xuống như đang cầu nguyện.'],
    ['Lâm', 'Có những ngọn hoa đăng trôi trên mặt hồ, đúng như người ta thả cho người đã khuất. Ai thả chúng? Đêm nay không có ai ở đây cả.']
  ],
  ch3frag: [
    ['Lâm', 'Mảnh cuối cùng. Ta ghép lại… và cuối cùng, trang giấy bị cắt nằm trọn trong tay.'],
    ['Lâm', '"Không thấy dấu hiệu trúng độc." "Ba người làm chứng." Bọn họ đã biết ngay từ đầu rằng những người ấy vô tội.'],
    ['Lâm', 'Mặt hồ… đèn hoa đăng đang tắt dần. Chúng đã thấy ta cầm nó. Chạy! Đến gốc vải cổ thụ ở phía bắc!']
  ],
  doFinal: [
    ['Ông Đỗ', 'Ngươi… đến được rồi.'],
    ['Lâm', 'Ông đã cắt trang giấy này.'],
    ['Ông Đỗ', 'Ta chỉ là bàn tay. Lệnh đưa từ trên xuống, kèm lời hứa chức quản kho. Ta tưởng chỉ là một tờ giấy.'],
    ['Ông Đỗ', 'Từ đêm ấy, đêm nào ta cũng nghe tiếng bước chân sau lưng. Ta giấu từng mảnh ở nơi chúng từng đứng. Không dám đốt. Cũng không dám trả.'],
    ['Ông Đỗ', 'Trong tay ngươi là trang giấy duy nhất nói rằng họ không có tội. Giữ nó, ngươi thành người kế tiếp bị truy lùng.'],
    ['Ông Đỗ', 'Đốt nó, cả hai ta được sống, và ngôi nhà sẽ im lặng trở lại. Chậu than ở đây. Ngươi chọn đi.']
  ]
};

// ---------- Tư liệu có thể đọc ----------
// clue: ghi vào mục Manh mối; codex: mở mục Tư liệu lịch sử
export const DOCS = {
  doc: {
    title: 'Hồ sơ "Tuần du miền Đông"',
    body: `<p>Tờ 15 — Ngự giá duyệt binh ở Chí Linh. Quan quân đón rước, cờ quạt rợp đường.</p>
<p>Tờ 16 — Ngự giá nghỉ lại Chí Linh.</p>
<p>Tờ 17 — Khởi giá về kinh, nghỉ chân tại vườn vải Đại Lai.</p>
<p>Tờ 19 — Hoàng thượng băng. Bắt Nguyễn Trãi.</p>
<p class="note">Tờ 17 rồi nhảy sang tờ 19. Không có tờ 18. Mép giấy phẳng và thẳng, là vết dao sắc chứ không phải sâu mọt.</p>`,
    clue: { id: 'c_doc', name: 'Hồ sơ thiếu tờ 18', desc: 'Từ tờ 17 nhảy sang tờ 19. Tờ bị mất bị cắt bằng dao sắc, có chủ ý.' },
    codex: 'tuandu'
  },
  ink: {
    title: 'Nghiên mực',
    body: `<p>Mực trong nghiên còn ẩm. Dưới nghiên có vết hằn của một tờ giấy từng được đặt lên, và dòng chữ đọc ngược qua vết hằn: <b>"cắt"</b>.</p>
<p class="note">Mực chưa khô: một người vừa ngồi đây đêm qua.</p>`,
    clue: { id: 'c_ink', name: 'Nghiên mực còn ẩm', desc: 'Vết bút hằn chữ "cắt". Có người ngồi đây viết/cắt trong đêm qua.' },
    codex: null
  },
  log: {
    title: 'Sổ trực kho văn thư',
    body: `<p>"Canh ba đêm qua: một người vào kho, mượn tập <i>Tuần du miền Đông</i>. Họ tên người mượn: <span class="scratch">██████████</span>. Giờ trả: —"</p>
<p>Chữ ký bị cạo bằng dao khắc ấn, loại dao chỉ phát cho thư lại giữ ấn.</p>
<p>Bên lề, nét bút lông thỏ, rất vội: <b>"Đừng hỏi."</b></p>`,
    clue: { id: 'c_log', name: 'Sổ trực bị cạo', desc: 'Người mượn tập hồ sơ là một thư lại giữ ấn. Chữ ký bị cạo bằng dao khắc ấn.' },
    codex: 'toanthu'
  },
  couplet: {
    title: 'Đôi câu đối',
    body: `<p>Đôi câu đối giấy đỏ đã ngả vàng treo hai bên bàn thờ:</p>
<p style="text-align:center"><i>"Một lòng trung với nước —<br>Ba đời hiếu với nhà."</i></p>
<p class="note">Vế bên phải bị rạch ngang bằng vật sắc.</p>`,
    clue: { id: 'c_couplet', name: 'Câu đối bị rạch', desc: 'Nhà này từng là nhà của một gia đình trung thần. Có người cố ý phá hủy chữ.' },
    codex: 'tamtoc'
  },
  tablets: {
    title: 'Bài vị',
    body: `<p>Ba bài vị gỗ đen, chữ nhũ vàng, đã mờ. Bát hương nguội lạnh, nhưng trong tàn tro có <b>chân hương còn mới</b>.</p>
<p class="note">Có người đã thắp hương ở đây không lâu trước.</p>`,
    clue: { id: 'c_tablets', name: 'Chân hương còn mới', desc: 'Có người đã đến thắp hương cho gia chủ không lâu trước khi ta tới.' },
    codex: null
  },
  cal7: { title: 'Tờ lịch (thư phòng)', body: '<p>Tờ lịch nhà bị xé dở. Một con số được khoanh đỏ rất đậm: <b>7</b>.</p>', clue: { id: 'c_cal7', name: 'Số khoanh đỏ: 7', desc: 'Tờ lịch ở thư phòng, khoanh số 7.' }, codex: null },
  cal3: { title: 'Tờ lịch (phòng ngủ)', body: '<p>Tờ lịch nhét dưới gối. Con số được khoanh đỏ: <b>3</b>.</p>', clue: { id: 'c_cal3', name: 'Số khoanh đỏ: 3', desc: 'Tờ lịch ở phòng ngủ, khoanh số 3.' }, codex: null },
  cal1: { title: 'Tờ lịch (nhà bếp)', body: '<p>Tờ lịch dính trên vách bếp, đã sém khói. Con số khoanh đỏ: <b>1</b>.</p>', clue: { id: 'c_cal1', name: 'Số khoanh đỏ: 1', desc: 'Tờ lịch ở nhà bếp, khoanh số 1.' }, codex: null },
  diary: {
    title: 'Nhật ký của Bé Mai [HƯ CẤU]',
    body: `<p>"Tháng này ta không ngủ được.</p>
<p>Hôm ấy bà Lộ bị gọi sang hầu. Bà không sợ. Bà bảo: <i>'Ta chỉ pha trà, chép thơ.'</i> Trước khi đi bà đưa ta chiếc trâm bạc: <i>'Nếu ta không về, cất cho kỹ.'</i></p>
<p>Sáng ra lính đến. Không ai hỏi gì cả."</p>
<p class="note">Đoạn sau bị ố nước, chỉ còn đọc được: "...ba người trực ngoài cửa... họ đều thấy..."</p>`,
    clue: { id: 'c_diary', name: 'Nhật ký Bé Mai', desc: 'Có ba người trực ngoài cửa đêm ấy và đều chứng kiến. Nhưng không ai hỏi họ.' },
    codex: 'thilo'
  },
  order: {
    title: 'Mật chỉ (khóa trong rương)',
    body: `<p>"Tờ 18 hồ sơ ngự giá phải được rút khỏi sổ. Giao thư lại <b>Đỗ</b> thực hiện trong đêm. Không hỏi, không lưu bản sao.</p>
<p>Việc thành, sẽ được giữ chức quản kho."</p>
<p class="note">Dấu ấn nửa mờ. Không rõ ai ra lệnh.</p>`,
    clue: { id: 'c_order', name: 'Mật chỉ cắt tờ 18', desc: 'Lệnh giao cho thư lại Đỗ rút trang khỏi hồ sơ, hứa thưởng chức quản kho.' },
    codex: 'ngthianh'
  },
  lantern: {
    title: 'Đèn hoa đăng',
    body: `<p>Một ngọn đèn giấy trôi dạt vào bờ. Trên cánh sen giấy có viết một dòng chữ đã nhòe:</p>
<p style="text-align:center"><i>"Gửi những người chưa được chôn cất tử tế."</i></p>`,
    clue: { id: 'c_lantern', name: 'Hoa đăng trên hồ', desc: 'Ai đó vẫn thả đèn cho những người đã mất ở Lệ Chi Viên.' },
    codex: null
  },
  stele: {
    title: 'Gốc vải cổ thụ',
    body: `<p>Gốc cây cổ thụ có thể đã chứng kiến mọi thứ. Nơi này người ta gọi là <b>Lệ Chi Viên</b>, vườn vải.</p>`,
    clue: null,
    codex: 'oan1464'
  }
};

// ---------- Tư liệu lịch sử (mục Tư liệu trong sổ) ----------
export const CODEX = {
  tuandu: { title: 'Chuyến tuần du năm Nhâm Tuất (1442) [SỬ]', body: 'Năm 1442, vua Lê Thái Tông đi tuần du miền Đông, duyệt binh ở Chí Linh. Trên đường về, nhà vua ghé vườn vải của Nguyễn Trãi ở Đại Lai (Gia Bình, Bắc Ninh) rồi đột ngột qua đời. Các nguồn ghi ngày khác nhau; game không khẳng định ngày cụ thể.' },
  toanthu: { title: 'Sử cũ ghi lại thế nào [SỬ]', body: 'Các bộ sử như Đại Việt sử ký toàn thư ghi nhận vụ việc rất ngắn: vua mất đột ngột ở Lệ Chi Viên, ngay sau đó Nguyễn Trãi bị khép tội. Nhiều nhà sử học cho rằng ghi chép thiếu chi tiết về diễn biến đêm ấy. Trang "tờ 18" trong game là hư cấu.' },
  tamtoc: { title: 'Tru di tam tộc [SỬ]', body: 'Nguyễn Trãi (1380–1442), tác giả Bình Ngô đại cáo, bị xử tội tru di tam tộc, một trong những hình phạt nặng nhất thời phong kiến. Một số người trong gia đình thoát nạn, trong đó có Nguyễn Anh Vũ, về sau được Lê Thánh Tông trọng dụng.' },
  thilo: { title: 'Nguyễn Thị Lộ [SỬ + giả thuyết]', body: 'Nguyễn Thị Lộ, thiếp của Nguyễn Trãi, được ghi là người hầu vua đêm cuối. Sử thần xưa như Ngô Sĩ Liên đổ phần lớn tội cho bà. Nhiều nhà nghiên cứu hiện đại cho rằng bà có thể là người bị oan, hoặc nhà vua mất vì bệnh. Đến nay chưa có kết luận chắc chắn.' },
  ngthianh: { title: 'Triều đình lúc ấy [giả thuyết]', body: 'Vua kế vị là Lê Nhân Tông còn rất nhỏ tuổi, mẹ là Nguyễn Thị Anh nắm quyền nhiếp chính. Một số học giả đưa giả thuyết rằng vụ án có yếu tố đấu đá trong triều. Đây là giả thuyết, chưa có chứng cứ trực tiếp. Mật chỉ trong game là hư cấu.' },
  oan1464: { title: 'Minh oan [SỬ]', body: 'Năm 1464, hai mươi hai năm sau vụ án, vua Lê Thánh Tông ban chiếu minh oan cho Nguyễn Trãi, cho tìm con cháu còn sống sót để trọng dụng. Năm 1980, UNESCO tôn vinh Nguyễn Trãi là Danh nhân văn hóa thế giới.' }
};

export const WHISPERS = [
  '…trang… giấy…', '…ai… cắt…', '…trả lại…', '…oan…', '…ba người… đều thấy…',
  '…ta không có tội…', '…đừng đốt…', '…nhớ tên…', '…đêm ấy…', '…ai biết… ai im…',
  '…nhìn… ta…'
];

export const TIPS = [
  'Bóng oan chỉ đứng yên khi bị nhìn thấy. Giữ nó trong tầm mắt và lùi lại.',
  'Ánh nến thờ giữ chúng ở xa. Thắp nến để có chỗ trú.',
  'Đèn dầu sắp cạn? Tìm bình dầu trong nhà. Đừng ở lâu trong bóng tối.',
  'Nhìn thẳng vào nó lâu quá, nó sẽ lùi đi. Nhưng chỉ lùi một lúc.'
];

export const ENDINGS = {
  truth: {
    title: 'MINH OAN',
    body: `Lâm ghép năm mảnh giấy lại, đặt vào đúng chỗ giữa tờ 17 và tờ 19.
Ông Đỗ khóc không thành tiếng. Mặt hồ sáng lên, những ngọn hoa đăng cháy trở lại, rồi từng bóng áo trắng cúi đầu, tan vào sương.
Khu vườn có lại tiếng côn trùng.

Không ai nghe lời Lâm trong triều đình hôm ấy. Nhưng trang giấy được cất giữ, lặng lẽ, qua nhiều đêm đông.
Sự thật không chết. Nó chỉ chờ một người đủ can đảm để mở hồ sơ ra.`
  },
  silence: {
    title: 'IM LẶNG',
    body: `Trang giấy cháy rất nhanh. Chữ "Ba người làm chứng" cuộn lại, đen đi, rồi tan thành tro.
Ông Đỗ thở ra như người vừa trút gánh nặng. Gió ngừng. Côn trùng ngừng. Cả khu vườn nín thở.

Nhiều năm sau, Lâm là quản kho văn thư.
Một đêm mưa, có tiếng gõ cửa. Một thư lại trẻ bước vào, tay run run cầm đèn.
"Ngươi là…?" Lâm nghe giọng mình, giống hệt giọng ông Đỗ năm nào.
"Chuyện này ta chỉ nói một lần."`
  }
};

export const HISTORY_FACTS = [
  'Nguyễn Trãi (1380–1442) là nhà chính trị, quân sự, văn hóa lớn; tác giả Bình Ngô đại cáo.',
  'Năm 1442, vua Lê Thái Tông (khoảng 18–19 tuổi) đột ngột qua đời tại Lệ Chi Viên; Nguyễn Trãi bị khép tội và bị xử tru di tam tộc.',
  'Năm 1464, vua Lê Thánh Tông ban chiếu minh oan cho Nguyễn Trãi, tìm người con còn sống sót để trọng dụng.',
  'Năm 1980, UNESCO tôn vinh Nguyễn Trãi là Danh nhân văn hóa thế giới.',
  'Nguyên nhân cái chết của nhà vua và vai trò của từng người đến nay vẫn là chủ đề tranh luận của giới sử học.'
];

export const FICTION_NOTE = 'Hư cấu: Lâm, ông Đỗ, Bé Mai, trang tờ 18 và mọi hiện tượng siêu nhiên. Có thật: bối cảnh năm 1442, vụ án Lệ Chi Viên, các nhân vật lịch sử và hậu quả được nêu ở mục Tư liệu.';
