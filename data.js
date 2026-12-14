/* Doheogo — nội dung bài học.
   Từ:  [chữ Hán, pinyin, nghĩa tiếng Việt]
        Pinyin: dấu "-" nối các âm tiết trong một từ (lǎo-shī → lǎoshī), dấu cách tách từ.
   Câu: { z: chữ Hán, p: pinyin, v: nghĩa, k: các mảnh để xếp câu }
        Mảnh dạng 'chữ|pinyin' khi cách đọc trong câu khác cách đọc riêng (biến điệu của 一, 不). */
window.DHG = [
  {
    t: 'Thanh điệu', d: 'Bốn thanh và thanh nhẹ', c: '#ff6fa6',
    tip: 'Tiếng Trung có 4 thanh và 1 thanh nhẹ. Cùng một âm "ma", đổi thanh là đổi nghĩa: mā (mẹ), má (tê), mǎ (ngựa), mà (mắng). Nghe nhiều trước, chưa cần nhớ chữ.',
    L: [
      { t: 'Bốn thanh với "ma"', tone: 1,
        w: [['妈', 'mā', 'mẹ'], ['麻', 'má', 'tê (tê tay, tê lưỡi)'], ['马', 'mǎ', 'con ngựa'], ['骂', 'mà', 'mắng'], ['吗', 'ma', 'không? (cuối câu hỏi)'], ['妈妈', 'mā-ma', 'mẹ (gọi hằng ngày)']],
        s: [{ z: '妈妈骂马吗？', p: 'Māma mà mǎ ma?', v: 'Mẹ mắng con ngựa à?', k: ['妈妈', '骂', '马', '吗'] }] },
      { t: 'Thanh điệu trong từ', tone: 1,
        w: [['书', 'shū', 'sách'], ['茶', 'chá', 'trà'], ['水', 'shuǐ', 'nước'], ['大', 'dà', 'to, lớn'], ['小', 'xiǎo', 'nhỏ, bé'], ['人', 'rén', 'người']],
        s: [] }
    ]
  },
  {
    t: 'Chào hỏi', d: 'Xin chào, cảm ơn, xin lỗi', c: '#ff8a5c',
    tip: '你好 viết nǐ hǎo nhưng đọc gần như "ní hǎo": hai thanh 3 đứng liền thì thanh 3 đầu đọc thành thanh 2. Thêm 吗 vào cuối câu là thành câu hỏi "có… không?".',
    L: [
      { t: 'Xin chào',
        w: [['你', 'nǐ', 'bạn, anh, chị (ngôi thứ hai)'], ['好', 'hǎo', 'tốt, khỏe'], ['你好', 'nǐ hǎo', 'xin chào'], ['我', 'wǒ', 'tôi, mình'], ['很', 'hěn', 'rất']],
        s: [{ z: '你好吗？', p: 'Nǐ hǎo ma?', v: 'Bạn khỏe không?', k: ['你', '好', '吗'] },
            { z: '我很好。', p: 'Wǒ hěn hǎo.', v: 'Tôi rất khỏe.', k: ['我', '很', '好'] }] },
      { t: 'Cảm ơn, xin lỗi',
        w: [['谢谢', 'xiè-xie', 'cảm ơn'], ['不客气', 'bú kè-qi', 'không có gì (đừng khách sáo)'], ['对不起', 'duì-bu-qǐ', 'xin lỗi'], ['没关系', 'méi guān-xi', 'không sao đâu'], ['再见', 'zài-jiàn', 'tạm biệt']],
        s: [{ z: '谢谢你！', p: 'Xièxie nǐ!', v: 'Cảm ơn bạn!', k: ['谢谢', '你'] }] },
      { t: 'Thầy cô và học sinh',
        w: [['是', 'shì', 'là'], ['老师', 'lǎo-shī', 'thầy giáo, cô giáo'], ['学生', 'xué-sheng', 'học sinh, sinh viên'], ['他', 'tā', 'anh ấy, ông ấy'], ['她', 'tā', 'cô ấy, bà ấy'], ['不', 'bù', 'không (phủ định)'], ['您', 'nín', 'ngài, ông, bà (lịch sự)']],
        s: [{ z: '我是学生。', p: 'Wǒ shì xuésheng.', v: 'Tôi là học sinh.', k: ['我', '是', '学生'] },
            { z: '她是老师。', p: 'Tā shì lǎoshī.', v: 'Cô ấy là giáo viên.', k: ['她', '是', '老师'] },
            { z: '他不是老师。', p: 'Tā bú shì lǎoshī.', v: 'Anh ấy không phải là giáo viên.', k: ['他', '不|bú', '是', '老师'] },
            { z: '你是学生吗？', p: 'Nǐ shì xuésheng ma?', v: 'Bạn là học sinh à?', k: ['你', '是', '学生', '吗'] }] }
    ]
  },
  {
    t: 'Làm quen', d: 'Tên, quốc tịch, bạn bè', c: '#c86bff',
    tip: 'Từ để hỏi (什么 gì, 哪 nào) đứng đúng chỗ của thông tin cần hỏi, giống tiếng Việt: 你叫什么名字？ = Bạn tên là gì? 的 nghĩa là "của" nhưng đứng trước: 我的朋友 = bạn của tôi.',
    L: [
      { t: 'Bạn tên là gì',
        w: [['叫', 'jiào', 'gọi là, tên là'], ['什么', 'shén-me', 'gì, cái gì'], ['名字', 'míng-zi', 'tên'], ['呢', 'ne', 'còn … thì sao? (hỏi lại)'], ['认识', 'rèn-shi', 'quen biết'], ['高兴', 'gāo-xìng', 'vui mừng']],
        s: [{ z: '你叫什么名字？', p: 'Nǐ jiào shénme míngzi?', v: 'Bạn tên là gì?', k: ['你', '叫', '什么', '名字'] },
            { z: '认识你很高兴。', p: 'Rènshi nǐ hěn gāoxìng.', v: 'Rất vui được quen bạn.', k: ['认识', '你', '很', '高兴'] },
            { z: '我很好，你呢？', p: 'Wǒ hěn hǎo, nǐ ne?', v: 'Tôi khỏe, còn bạn?', k: ['我', '很', '好', '你', '呢'] }] },
      { t: 'Người nước nào',
        w: [['哪', 'nǎ', 'nào'], ['国', 'guó', 'nước, quốc gia'], ['中国', 'Zhōng-guó', 'Trung Quốc'], ['越南', 'Yuè-nán', 'Việt Nam'], ['美国', 'Měi-guó', 'nước Mỹ']],
        s: [{ z: '你是哪国人？', p: 'Nǐ shì nǎ guó rén?', v: 'Bạn là người nước nào?', k: ['你', '是', '哪', '国', '人'] },
            { z: '我是越南人。', p: 'Wǒ shì Yuènán rén.', v: 'Tôi là người Việt Nam.', k: ['我', '是', '越南', '人'] },
            { z: '她是中国人。', p: 'Tā shì Zhōngguó rén.', v: 'Cô ấy là người Trung Quốc.', k: ['她', '是', '中国', '人'] }] },
      { t: 'Bạn bè',
        w: [['朋友', 'péng-you', 'bạn bè'], ['同学', 'tóng-xué', 'bạn học'], ['的', 'de', 'của'], ['我们', 'wǒ-men', 'chúng tôi, chúng ta'], ['你们', 'nǐ-men', 'các bạn'], ['他们', 'tā-men', 'họ, bọn họ'], ['都', 'dōu', 'đều']],
        s: [{ z: '他是我的朋友。', p: 'Tā shì wǒ de péngyou.', v: 'Anh ấy là bạn của tôi.', k: ['他', '是', '我', '的', '朋友'] },
            { z: '我们是同学。', p: 'Wǒmen shì tóngxué.', v: 'Chúng tôi là bạn học.', k: ['我们', '是', '同学'] },
            { z: '他们都是老师。', p: 'Tāmen dōu shì lǎoshī.', v: 'Họ đều là giáo viên.', k: ['他们', '都', '是', '老师'] }] }
    ]
  },
  {
    t: 'Số đếm', d: 'Từ 1 đến 99', c: '#2fae8f', nums: true,
    tip: 'Số ghép giống hệt tiếng Việt: 十一 = mười một, 二十 = hai mươi, 二十五 = hai mươi lăm. Đếm đồ vật phải có lượng từ ở giữa, hay dùng nhất là 个: 三个朋友 = ba người bạn.',
    L: [
      { t: 'Một đến năm',
        w: [['一', 'yī', 'số 1, một'], ['二', 'èr', 'số 2, hai'], ['三', 'sān', 'số 3, ba'], ['四', 'sì', 'số 4, bốn'], ['五', 'wǔ', 'số 5, năm']],
        s: [] },
      { t: 'Sáu đến mười',
        w: [['六', 'liù', 'số 6, sáu'], ['七', 'qī', 'số 7, bảy'], ['八', 'bā', 'số 8, tám'], ['九', 'jiǔ', 'số 9, chín'], ['十', 'shí', 'số 10, mười']],
        s: [] },
      { t: 'Mấy, bao nhiêu',
        w: [['几', 'jǐ', 'mấy (số nhỏ)'], ['多少', 'duō-shao', 'bao nhiêu'], ['个', 'gè', 'cái, chiếc (lượng từ chung)'], ['岁', 'suì', 'tuổi'], ['有', 'yǒu', 'có'], ['零', 'líng', 'số 0, không']],
        s: [{ z: '你几岁？', p: 'Nǐ jǐ suì?', v: 'Bạn mấy tuổi?', k: ['你', '几', '岁'] },
            { z: '我二十岁。', p: 'Wǒ èrshí suì.', v: 'Tôi hai mươi tuổi.', k: ['我', '二十|èrshí', '岁'] },
            { z: '我有三个朋友。', p: 'Wǒ yǒu sān gè péngyou.', v: 'Tôi có ba người bạn.', k: ['我', '有', '三', '个', '朋友'] },
            { z: '你有多少同学？', p: 'Nǐ yǒu duōshao tóngxué?', v: 'Bạn có bao nhiêu bạn học?', k: ['你', '有', '多少', '同学'] }] }
    ]
  },
  {
    t: 'Gia đình', d: 'Bố mẹ, anh chị em', c: '#ff7aa8',
    tip: '有 là "có", phủ định là 没有, không ai nói 不有. Đếm người trong nhà dùng 口: 我家有四口人 = nhà tôi có bốn người.',
    L: [
      { t: 'Anh chị em',
        w: [['爸爸', 'bà-ba', 'bố'], ['哥哥', 'gē-ge', 'anh trai'], ['姐姐', 'jiě-jie', 'chị gái'], ['弟弟', 'dì-di', 'em trai'], ['妹妹', 'mèi-mei', 'em gái']],
        s: [{ z: '我有一个哥哥。', p: 'Wǒ yǒu yí gè gēge.', v: 'Tôi có một anh trai.', k: ['我', '有', '一|yí', '个', '哥哥'] },
            { z: '她是我的姐姐。', p: 'Tā shì wǒ de jiějie.', v: 'Cô ấy là chị gái của tôi.', k: ['她', '是', '我', '的', '姐姐'] },
            { z: '我妈妈是老师。', p: 'Wǒ māma shì lǎoshī.', v: 'Mẹ tôi là giáo viên.', k: ['我', '妈妈', '是', '老师'] }] },
      { t: 'Nhà tôi',
        w: [['家', 'jiā', 'nhà, gia đình'], ['没有', 'méi-yǒu', 'không có'], ['口', 'kǒu', 'miệng; người (đếm người trong nhà)'], ['儿子', 'ér-zi', 'con trai'], ['女儿', 'nǚ-ér', 'con gái']],
        s: [{ z: '我家有四口人。', p: 'Wǒ jiā yǒu sì kǒu rén.', v: 'Nhà tôi có bốn người.', k: ['我', '家', '有', '四', '口', '人'] },
            { z: '我没有妹妹。', p: 'Wǒ méiyǒu mèimei.', v: 'Tôi không có em gái.', k: ['我', '没有', '妹妹'] },
            { z: '你有女儿吗？', p: 'Nǐ yǒu nǚ\'ér ma?', v: 'Bạn có con gái không?', k: ['你', '有', '女儿', '吗'] }] },
      { t: 'Chó, mèo và yêu thương',
        w: [['爱', 'ài', 'yêu'], ['和', 'hé', 'và'], ['狗', 'gǒu', 'con chó'], ['猫', 'māo', 'con mèo'], ['也', 'yě', 'cũng']],
        s: [{ z: '我爱爸爸妈妈。', p: 'Wǒ ài bàba māma.', v: 'Tôi yêu bố mẹ.', k: ['我', '爱', '爸爸', '妈妈'] },
            { z: '我家有狗和猫。', p: 'Wǒ jiā yǒu gǒu hé māo.', v: 'Nhà tôi có chó và mèo.', k: ['我', '家', '有', '狗', '和', '猫'] },
            { z: '我也爱你。', p: 'Wǒ yě ài nǐ.', v: 'Tôi cũng yêu bạn.', k: ['我', '也', '爱', '你'] }] }
    ]
  },
  {
    t: 'Ăn uống', d: 'Gọi món, mua đồ', c: '#f0a020',
    tip: 'Hỏi giá: 多少钱？ Tiền nói hằng ngày dùng 块 (một đồng nhân dân tệ). 想 là "muốn" nhẹ nhàng, 要 là "muốn, cần" dứt khoát hơn.',
    L: [
      { t: 'Ăn và uống',
        w: [['吃', 'chī', 'ăn'], ['喝', 'hē', 'uống'], ['米饭', 'mǐ-fàn', 'cơm'], ['面条', 'miàn-tiáo', 'mì sợi'], ['菜', 'cài', 'món ăn, rau']],
        s: [{ z: '我吃米饭。', p: 'Wǒ chī mǐfàn.', v: 'Tôi ăn cơm.', k: ['我', '吃', '米饭'] },
            { z: '你喝茶吗？', p: 'Nǐ hē chá ma?', v: 'Bạn uống trà không?', k: ['你', '喝', '茶', '吗'] },
            { z: '他不吃面条。', p: 'Tā bù chī miàntiáo.', v: 'Anh ấy không ăn mì.', k: ['他', '不', '吃', '面条'] }] },
      { t: 'Muốn ăn gì',
        w: [['想', 'xiǎng', 'muốn; nhớ'], ['要', 'yào', 'cần, đòi'], ['水果', 'shuǐ-guǒ', 'hoa quả'], ['苹果', 'píng-guǒ', 'quả táo'], ['好吃', 'hǎo-chī', 'ngon'], ['杯', 'bēi', 'cốc, ly']],
        s: [{ z: '我想喝茶。', p: 'Wǒ xiǎng hē chá.', v: 'Tôi muốn uống trà.', k: ['我', '想', '喝', '茶'] },
            { z: '我要一杯水。', p: 'Wǒ yào yì bēi shuǐ.', v: 'Cho tôi một cốc nước.', k: ['我', '要', '一|yì', '杯', '水'] },
            { z: '苹果很好吃。', p: 'Píngguǒ hěn hǎochī.', v: 'Táo rất ngon.', k: ['苹果', '很', '好吃'] },
            { z: '你想吃什么？', p: 'Nǐ xiǎng chī shénme?', v: 'Bạn muốn ăn gì?', k: ['你', '想', '吃', '什么'] }] },
      { t: 'Đi mua đồ',
        w: [['这', 'zhè', 'này, đây'], ['那', 'nà', 'kia, đó'], ['钱', 'qián', 'tiền'], ['块', 'kuài', 'đồng (tiền)'], ['买', 'mǎi', 'mua'], ['商店', 'shāng-diàn', 'cửa hàng']],
        s: [{ z: '这个多少钱？', p: 'Zhège duōshao qián?', v: 'Cái này bao nhiêu tiền?', k: ['这个|zhège', '多少', '钱'] },
            { z: '十块钱。', p: 'Shí kuài qián.', v: 'Mười đồng.', k: ['十', '块', '钱'] },
            { z: '我想买苹果。', p: 'Wǒ xiǎng mǎi píngguǒ.', v: 'Tôi muốn mua táo.', k: ['我', '想', '买', '苹果'] },
            { z: '那是什么？', p: 'Nà shì shénme?', v: 'Kia là cái gì?', k: ['那', '是', '什么'] }] }
    ]
  },
  {
    t: 'Thời gian', d: 'Hôm nay, mấy giờ, đi đâu', c: '#3d8bff',
    tip: 'Thời gian đứng trước động từ: 我明天去 = mai tôi đi. Muốn nói "ở đâu" thì 在 + nơi chốn: 妈妈在医院 = mẹ ở bệnh viện.',
    L: [
      { t: 'Hôm nay, ngày mai',
        w: [['今天', 'jīn-tiān', 'hôm nay'], ['明天', 'míng-tiān', 'ngày mai'], ['昨天', 'zuó-tiān', 'hôm qua'], ['天气', 'tiān-qì', 'thời tiết'], ['热', 'rè', 'nóng'], ['冷', 'lěng', 'lạnh']],
        s: [{ z: '今天很热。', p: 'Jīntiān hěn rè.', v: 'Hôm nay rất nóng.', k: ['今天', '很', '热'] },
            { z: '明天天气很好。', p: 'Míngtiān tiānqì hěn hǎo.', v: 'Ngày mai thời tiết rất đẹp.', k: ['明天', '天气', '很', '好'] },
            { z: '昨天很冷吗？', p: 'Zuótiān hěn lěng ma?', v: 'Hôm qua lạnh lắm à?', k: ['昨天', '很', '冷', '吗'] }] },
      { t: 'Mấy giờ rồi',
        w: [['现在', 'xiàn-zài', 'bây giờ'], ['点', 'diǎn', 'giờ (mấy giờ)'], ['分钟', 'fēn-zhōng', 'phút'], ['上午', 'shàng-wǔ', 'buổi sáng'], ['中午', 'zhōng-wǔ', 'buổi trưa'], ['下午', 'xià-wǔ', 'buổi chiều']],
        s: [{ z: '现在几点？', p: 'Xiànzài jǐ diǎn?', v: 'Bây giờ là mấy giờ?', k: ['现在', '几', '点'] },
            { z: '现在三点。', p: 'Xiànzài sān diǎn.', v: 'Bây giờ là ba giờ.', k: ['现在', '三', '点'] },
            { z: '我们下午喝茶。', p: 'Wǒmen xiàwǔ hē chá.', v: 'Buổi chiều chúng tôi uống trà.', k: ['我们', '下午', '喝', '茶'] }] },
      { t: 'Đi đâu đấy',
        w: [['去', 'qù', 'đi (đến đâu)'], ['来', 'lái', 'đến, tới'], ['在', 'zài', 'ở, tại'], ['哪儿', 'nǎr', 'ở đâu'], ['学校', 'xué-xiào', 'trường học'], ['医院', 'yī-yuàn', 'bệnh viện']],
        s: [{ z: '你去哪儿？', p: 'Nǐ qù nǎr?', v: 'Bạn đi đâu?', k: ['你', '去', '哪儿'] },
            { z: '我去学校。', p: 'Wǒ qù xuéxiào.', v: 'Tôi đến trường.', k: ['我', '去', '学校'] },
            { z: '妈妈在医院。', p: 'Māma zài yīyuàn.', v: 'Mẹ ở bệnh viện.', k: ['妈妈', '在', '医院'] },
            { z: '我明天来。', p: 'Wǒ míngtiān lái.', v: 'Ngày mai tôi đến.', k: ['我', '明天', '来'] }] }
    ]
  },
  {
    t: 'Sở thích', d: 'Nghe, nói, đọc, viết', c: '#e0457b',
    tip: '喜欢 + việc làm = thích làm gì: 喜欢看电影 = thích xem phim. 会 là "biết" do học mà có: 会说汉语 = biết nói tiếng Trung.',
    L: [
      { t: 'Nghe, nói, đọc, viết',
        w: [['看', 'kàn', 'xem, nhìn'], ['听', 'tīng', 'nghe'], ['说', 'shuō', 'nói'], ['读', 'dú', 'đọc'], ['写', 'xiě', 'viết'], ['字', 'zì', 'chữ'], ['请', 'qǐng', 'mời, xin vui lòng']],
        s: [{ z: '我看书。', p: 'Wǒ kàn shū.', v: 'Tôi đọc sách.', k: ['我', '看', '书'] },
            { z: '他说什么？', p: 'Tā shuō shénme?', v: 'Anh ấy nói gì?', k: ['他', '说', '什么'] },
            { z: '请写你的名字。', p: 'Qǐng xiě nǐ de míngzi.', v: 'Xin hãy viết tên của bạn.', k: ['请', '写', '你', '的', '名字'] }] },
      { t: 'Học tiếng Trung',
        w: [['学习', 'xué-xí', 'học, học tập'], ['汉语', 'Hàn-yǔ', 'tiếng Trung (tiếng Hán)'], ['汉字', 'Hàn-zì', 'chữ Hán'], ['会', 'huì', 'biết (làm gì)'], ['喜欢', 'xǐ-huan', 'thích'], ['电影', 'diàn-yǐng', 'phim']],
        s: [{ z: '我喜欢学习汉语。', p: 'Wǒ xǐhuan xuéxí Hànyǔ.', v: 'Tôi thích học tiếng Trung.', k: ['我', '喜欢', '学习', '汉语'] },
            { z: '你会说汉语吗？', p: 'Nǐ huì shuō Hànyǔ ma?', v: 'Bạn biết nói tiếng Trung không?', k: ['你', '会', '说', '汉语', '吗'] },
            { z: '我会写这个字。', p: 'Wǒ huì xiě zhège zì.', v: 'Tôi biết viết chữ này.', k: ['我', '会', '写', '这个|zhège', '字'] },
            { z: '她喜欢看电影。', p: 'Tā xǐhuan kàn diànyǐng.', v: 'Cô ấy thích xem phim.', k: ['她', '喜欢', '看', '电影'] }] }
    ]
  }
];
