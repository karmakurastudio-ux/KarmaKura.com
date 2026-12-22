import { GenderOption, Language, LocalizedText } from '../types';
import { buildLifeChronicle, LifeChronicleData } from './lifeChronicle';

export interface PassageSignProfile {
  number: 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9;
  roman: string;
  title: LocalizedText;
  elementalManner: LocalizedText;
  symbolicHow: LocalizedText;
  guidingVow: LocalizedText;
}

export interface MeridianCountdownParts {
  years: number;
  months: number;
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  formattedDate: string; // YY : MM : DD
  formattedClock: string; // HH:MM:SS
  formattedFull: string; // YY : MM : DD : HH:MM:SS
}

export interface MeridianCrossroadsWindow {
  windowLabel: string;
  monthsAway: number;
  daysAway: number;
  theme: LocalizedText;
  guidance: LocalizedText;
}

export interface MeridianReading {
  dob: string;
  birthTime: string;
  hasCustomBirthHour: boolean;
  displayName: string;
  chronicle: LifeChronicleData;
  horizonDate: Date;
  horizonSpanYears: number;
  isExtendedStarlightArc: boolean;
  countdown: MeridianCountdownParts;
  arcElapsedPercent: number;
  arcRemainingPercent: number;
  passageSign: PassageSignProfile;
  crossroads: MeridianCrossroadsWindow;
  ledgerCode: string;
  celestialBearing: string;
  spokenNarration: string;
}

export const PASSAGE_SIGNS: Record<1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9, PassageSignProfile> = {
  1: {
    number: 1,
    roman: 'I',
    title: {
      th: 'เทียนที่ยังไม่จุดไฟ',
      ja: '灯らぬ蝋燭',
      ko: '불붙지 않은 초',
      zh: '未燃之燭',
      vi: 'Ngọn Nến Chưa Thắp',
      hi: 'अनजली बाती',
      es: 'El Cirio Sin Llama',
      en: 'The Unlit Taper',
    },
    elementalManner: {
      th: 'ด้วยประกายไฟเงียบงันและการเฝ้ายามเพียงลำพัง',
      ja: '無音の火花と孤独な見張りによって',
      ko: '소리 없는 불꽃과 홀로 선 파수로',
      zh: '以無聲火星與獨自守夜渡行',
      vi: 'Bằng tia lửa lặng câm và phiên canh đơn độc',
      hi: 'मौन चिंगारी और एकाकी पहरे के साथ',
      es: 'Por chispa muda y vigilia solitaria',
      en: 'By Silent Spark & Solitary Watch',
    },
    symbolicHow: {
      th: 'เส้นทางนี้ไม่ได้เปิดออกด้วยเสียงอึกทึก แต่ด้วยแสงวูบเดียวในโถงมืดเมื่อทุกคนหลับใหล คุณเดินผ่านประตูที่ไม่มีใครเห็นกุญแจ และทิ้งเพียงรอยขี้เถ้าอุ่นไว้เบื้องหลัง',
      ja: 'この道は喧騒ではなく、皆が眠る暗い回廊で一度だけ瞬く火によって開かれます。鍵の所在を知らぬ門を独りくぐり、背後に微かな灰の温もりだけを残します。',
      ko: '이 통로는 소란이 아니라 모두가 잠든 어두운 회랑에서 단 한 번 깜박이는 불씨로 열립니다. 열쇠 없는 문을 홀로 건너며 뒤에는 식어가는 재의 온기만 남깁니다.',
      zh: '此途不憑喧聲開啟，只在眾人沉睡的幽暗長廊裡因一星微火而顯形。你獨自穿過無人見過鑰匙的石門，身後只餘一點尚溫的灰燼。',
      vi: 'Lối đi này không mở giữa ồn ào, mà hé ra bằng một tia lửa đơn độc trong hành lang tối khi vạn vật đã ngủ say—bạn bước qua cánh cửa không ai thấy chìa, chỉ để lại chút tro còn ấm.',
      hi: 'यह मार्ग शोर से नहीं, बल्कि गहरी रात के सूने गलियारे में एक अकेली चिंगारी से खुलता है। आप उस द्वार के पार जाते हैं जिसकी कुंजी किसी ने नहीं देखी, पीछे केवल हल्की राख छूटती है।',
      es: 'Este tránsito no se abre con estruendo, sino con una sola chispa en el corredor oscuro cuando todos duermen. Cruzas una puerta sin llave visible y dejas apenas ceniza tibia detrás.',
      en: 'This passage does not open in daylight, but by a single spark struck in a dark hall while others sleep. You cross a gate whose key no one remembers seeing, leaving only warm ash behind.',
    },
    guidingVow: {
      th: 'ผู้ที่ถือไส้เทียนย่อมเลือกเองว่าเมื่อใดความมืดจะเอ่ยนาม',
      ja: '芯を握る者だけが、闇が名を呼ぶ刻を選ぶ。',
      ko: '심지를 쥔 자만이 어둠이 이름을 부르는 시각을 정한다.',
      zh: '唯獨執燭之人，能決定黑夜何時呼喚其名。',
      vi: 'Chỉ người cầm bấc nến mới định đoạt khoảnh khắc bóng tối gọi tên.',
      hi: 'जिसके हाथ में बाती है, वही तय करता है कि अंधकार कब नाम पुकारे।',
      es: 'Solo quien sostiene la mecha decide cuándo la sombra pronuncia su nombre.',
      en: 'Only the hand that holds the wick decides when the dark speaks its name.',
    },
  },
  2: {
    number: 2,
    roman: 'II',
    title: {
      th: 'กระจกสีนิล',
      ja: '黒曜の鏡',
      ko: '검은 유리',
      zh: '玄黑之鏡',
      vi: 'Tấm Gương Hắc Diện',
      hi: 'काला दर्पण',
      es: 'El Cristal Negro',
      en: 'The Black Glass',
    },
    elementalManner: {
      th: 'ด้วยเงาสะท้อนที่นิ่งงันและเสียงสะท้อนใต้น้ำลึก',
      ja: '動かぬ水面と沈んだ木霊によって',
      ko: '얼어붙은 수면과 가라앉은 메아리로',
      zh: '以靜止倒影與沉淵迴響渡行',
      vi: 'Bằng mặt gương bất động và tiếng vọng đáy sâu',
      hi: 'स्तब्ध प्रतिबिंब और डूबी हुई प्रतिध्वनि के साथ',
      es: 'Por espejo inmóvil y eco sumergido',
      en: 'By Still Mirror & Drowned Echo',
    },
    symbolicHow: {
      th: 'กาลเวลาของคุณไม่ได้เดินเป็นเส้นตรง แต่พับทบเหมือนผิวน้ำสีดำยามไร้ลม สิ่งที่คุณคิดว่าจากไปแล้วเพียงยืนรออยู่อีกฟากของบานกระจกเพื่อทวงถามคำตอบเดิม',
      ja: 'あなたの時は直線ではなく、無風の黒い水面のように折り畳まれます。過ぎ去ったと思った出来事は消えておらず、鏡の向こう側で同じ問いを抱えて静かに待っています。',
      ko: '당신의 시간은 직선이 아니라 바람 없는 검은 수면처럼 접혀 있습니다. 지나갔다고 믿은 것들은 사라지지 않고 유리 너머에서 같은 물음을 품은 채 기다립니다.',
      zh: '你的時間並非直線，而是如無風黑水般層層摺疊。你以為早已遠去的事物從未真正消散，只靜立於鏡面另一側，等待同一句未竟之答。',
      vi: 'Thời gian của bạn không trôi thẳng mà gấp nếp như mặt nước đen lặng gió. Những điều tưởng đã khuất bóng vẫn đứng lặng bên kia mặt gương, chờ câu trả lời cũ.',
      hi: 'आपका समय सीधी रेखा में नहीं चलता, बल्कि शांत काले जल की तरह मुड़ता है। जिसे आप बीता हुआ समझते हैं, वह दर्पण के पार उसी पुराने प्रश्न के साथ मौन खड़ा है।',
      es: 'Tu tiempo no corre en línea recta, sino doblado como agua negra sin viento. Lo que creías ido no desapareció: aguarda al otro lado del cristal con la misma pregunta intacta.',
      en: 'Your time does not run in a straight line; it folds like windless black water. What you believed had passed never vanished—it waits on the far side of the glass with the same unanswered question.',
    },
    guidingVow: {
      th: 'อย่าสบตาเงาในน้ำจนกว่าจะพร้อมจำเสียงของตัวเองได้',
      ja: '自らの声を思い出せるまで、水面の影を覗き込んではならない。',
      ko: '스스로의 목소리를 알아들을 준비가 되기 전엔 검은 수면을 들여다보지 말라.',
      zh: '在認出自己的聲音之前，莫輕易凝視黑水中的倒影。',
      vi: 'Đừng nhìn sâu vào bóng nước đen cho tới khi bạn nhận ra chính giọng nói của mình.',
      hi: 'जब तक अपनी ही आवाज़ पहचानने को तैयार न हों, काले दर्पण में मत झाँकें।',
      es: 'No mires al espejo negro hasta que reconozcas el eco de tu propia voz.',
      en: 'Do not lean into the black glass until you can recognize your own echo.',
    },
  },
  3: {
    number: 3,
    roman: 'III',
    title: {
      th: 'สมุดขี้เถ้า',
      ja: '灰の台帳',
      ko: '재의 기록부',
      zh: '餘燼名冊',
      vi: 'Sổ Tro Tàn',
      hi: 'भस्म पंजिका',
      es: 'El Libro de Ceniza',
      en: 'The Ash Ledger',
    },
    elementalManner: {
      th: 'ด้วยลางบอกเหตุที่ถูกเอ่ยและหมึกแห่งถ่านไฟ',
      ja: '囁かれた予兆と熾火の墨によって',
      ko: '입술에 맺힌 징조와 잿빛 먹물로',
      zh: '以低語徵兆與燼墨書寫渡行',
      vi: 'Bằng điềm báo thì thầm và nét mực tro than',
      hi: 'फुसफुसाए शकुन और अंगार-स्याही के साथ',
      es: 'Por presagio susurrado y tinta de brasa',
      en: 'By Spoken Omen & Ember Ink',
    },
    symbolicHow: {
      th: 'ทุกคำสัญญาที่เคยเอ่ยเบาๆ ในห้องว่างถูกจดบันทึกไว้บนหน้ากระดาษที่ขอบไหม้เกรียม ชะตาของคุณเคลื่อนไหวผ่านคำพูดที่ไม่มีใครลืมได้ลง—ทั้งคำที่กล่าวออกไปและคำที่กลืนเก็บไว้',
      ja: '誰もいない部屋で呟かれた約束が、縁の焦げた頁に刻まれています。あなたの運命は忘れられぬ言葉によって動きます——口にした言葉も、飲み込んだ言葉も等しく。',
      ko: '빈방에서 낮게 중얼거린 맹세들이 가장자리가 그을린 종이에 적혀 있습니다. 당신의 흐름은 잊히지 않는 말들로 움직입니다—끝내 꺼낸 말과 삼켜 버린 말 모두에 의해.',
      zh: '空室裡低聲許下的每一句諾言，皆被抄錄在焦邊古頁之上。驅動你命途的，是那些始終無法遺忘的言語——說出口的，與吞回喉間的，皆然。',
      vi: 'Mọi lời hẹn thầm trong căn phòng trống đều được chép lên trang giấy cháy xém viền. Vòng xoay của bạn chuyển động theo những lời không thể quên—cả điều đã nói lẫn điều nuốt ngược vào trong.',
      hi: 'सूने कक्ष में फुसफुसाए गए हर वचन को झुलसे किनारों वाले पन्नों पर दर्ज किया गया है। आपका चक्र उन्हीं शब्दों से घूमता है जिन्हें भुलाया नहीं जा सका—कहे गए भी और अनकहे भी।',
      es: 'Cada promesa susurrada en un cuarto vacío queda inscrita en páginas de borde quemado. Tu tránsito obedece a palabras imposibles de olvidar: tanto las pronunciadas como las calladas.',
      en: 'Every vow whispered in an empty room is entered onto scorched pages. Your passage turns upon words that refuse to fade—those spoken aloud, and those swallowed in silence.',
    },
    guidingVow: {
      th: 'ถ้อยคำที่ถูกเขียนด้วยเถ้าถ่านย่อมอ่านออกชัดที่สุดเมื่อไฟมอดลง',
      ja: '灰で記された文字は、火が落ちたあとに最も鮮やかに浮かび上がる。',
      ko: '재로 쓴 문장은 불꽃이 사그라든 뒤에야 가장 선명히 읽힌다.',
      zh: '以餘燼書寫的字句，唯有在火光熄落後才顯出真跡。',
      vi: 'Chữ viết bằng tro chỉ hiện rõ nhất khi ngọn lửa đã tàn.',
      hi: 'राख से लिखे अक्षर तभी स्पष्ट पढ़े जाते हैं जब लपटें बुझ जाती हैं।',
      es: 'Lo escrito en ceniza solo se lee con claridad cuando muere la llama.',
      en: 'What is written in ash becomes legible only after the fire dies down.',
    },
  },
  4: {
    number: 4,
    roman: 'IV',
    title: {
      th: 'นาฬิกาแดดเหล็ก',
      ja: '鉄の日時計',
      ko: '무쇠 해시계',
      zh: '玄鐵日晷',
      vi: 'Đồng Hồ Nắng Bằng Sắt',
      hi: 'लौह धूपघड़ी',
      es: 'El Reloj de Hierro',
      en: 'The Iron Sundial',
    },
    elementalManner: {
      th: 'ด้วยศิลาอันเย็นเยียบและเงาที่ไม่เคยคลาดเคลื่อน',
      ja: '冷たい石と寸分違わぬ影によって',
      ko: '차가운 돌과 한 치도 어긋나지 않는 그림자로',
      zh: '以冷石刻度與分毫不差之影渡行',
      vi: 'Bằng phiến đá lạnh và bóng đổ không sai một ly',
      hi: 'शीतल पाषाण और अचूक छाया के साथ',
      es: 'Por piedra fría y sombra inexorable',
      en: 'By Cold Stone & Exact Shadow',
    },
    symbolicHow: {
      th: 'ไม่มีการเร่งเร้า ไม่มีคำปลอบโยน มีเพียงเข็มเหล็กที่ลากเงาข้ามศิลาอย่างเที่ยงตรง ทุกฤดูกาลที่คุณแบกรับไว้เงียบๆ ได้สลักร่องลึกบนฐานหินซึ่งกาลเวลาไม่อาจลบเลือน',
      ja: '急かすことも慰めることもなく、鉄の針が石の上を寸分違わず影で刻みます。黙って耐えた季節の重みが、風化せぬ溝となって台座に深く彫り込まれています。',
      ko: '재촉도 위로도 없이, 무쇠 바늘이 돌 위로 정확한 그림자를 끌고 지나갑니다. 말없이 버텨 낸 계절의 무게가 시간도 지우지 못할 홈으로 새겨져 있습니다.',
      zh: '不催促，亦不安慰，唯見玄鐵晷針在冷石上拖出精準無誤的長影。你沉默承擔過的每個季節，早已鑿刻成歲月難抹的深紋。',
      vi: 'Không thúc giục, cũng chẳng vỗ về—chỉ có chiếc kim sắt kéo bóng qua phiến đá lạnh với độ chuẩn tuyệt đối. Sức nặng của những mùa bạn lặng lẽ gánh vác đã khắc rãnh sâu không thể xóa.',
      hi: 'न कोई हड़बड़ी, न कोई सांत्वना—केवल लोहे की सुई शीतल पत्थर पर सटीक छाया खींचती चलती है। आपने जिन ऋतुओं को मौन सहा, उनकी लकीरें समय भी नहीं मिटा सकता।',
      es: 'Sin prisa ni consuelo, la aguja de hierro arrastra su sombra exacta sobre la piedra fría. El peso de las estaciones soportadas en silencio ha labrado un surco que los años no borran.',
      en: 'Neither hurried nor merciful, an iron gnomon drags its shadow across cold stone. Every season you bore without complaint has cut a groove into the plinth that weather cannot erase.',
    },
    guidingVow: {
      th: 'เงาของศิลาไม่เคยโกหกว่าเที่ยงวันผ่านพ้นไปแล้วกี่ชั่วยาม',
      ja: '石の影は、正午からどれほど時が過ぎたかを決して偽らない。',
      ko: '돌 위의 그림자는 정오가 얼마나 지났는지 결코 속이지 않는다.',
      zh: '石上之影，從不謊報正午已過幾許。',
      vi: 'Bóng đổ trên đá chưa từng nói dối về giờ ngọ đã trôi qua.',
      hi: 'पत्थर की छाया कभी झूठ नहीं बोलती कि दोपहर कब बीत गई।',
      es: 'La sombra sobre la piedra jamás miente sobre cuántas horas han pasado del mediodía.',
      en: 'The shadow on the stone never lies about how far past noon the day has fallen.',
    },
  },
  5: {
    number: 5,
    roman: 'V',
    title: {
      th: 'พายุพลิกทิศ',
      ja: '向きを変える疾風',
      ko: '방향을 트는 돌풍',
      zh: '逆轉之風',
      vi: 'Cơn Gió Đổi Chiều',
      hi: 'दिशा बदलने वाला झंझावात',
      es: 'La Galerna Súbita',
      en: 'The Turning Gale',
    },
    elementalManner: {
      th: 'ด้วยลมกรรโชกกะทันหันและเชือกสมอที่ขาดสะบั้น',
      ja: '突然の突風と断ち切られた舫い綱によって',
      ko: '갑작스러운 돌풍과 끊어진 닻줄로',
      zh: '以驟起疾風與驟斷纜繩渡行',
      vi: 'Bằng cơn gió giật bất ngờ và sợi dây neo đứt phăng',
      hi: 'अचानक उठे बवंडर और टूटी हुई लंगर-रस्सी के साथ',
      es: 'Por ráfaga súbita y amarra rota',
      en: 'By Sudden Squall & Severed Mooring',
    },
    symbolicHow: {
      th: 'เส้นทางนี้ไม่เคยเตือนล่วงหน้า—เชือกผูกเรือจะขาดในคืนที่ท้องทะเลดูสงบที่สุด การเปลี่ยนผ่านของคุณเกิดขึ้นฉับพลันราวฟ้าแลบที่เผาแผนที่เก่าแล้วเผยฝั่งทะเลที่ไม่เคยมีชื่อ',
      ja: 'この道は前触れを与えません——海が最も凪いだ夜に舫い綱は断たれます。あなたの転換は古い海図を焼き、名もなき岸を照らす稲妻のように唐突に訪れます。',
      ko: '이 통로는 예고하지 않습니다—바다가 가장 고요한 밤에 닻줄이 끊어집니다. 당신의 전환은 낡은 해도를 태우고 이름 없는 해안을 드러내는 번개처럼 갑작스럽게 찾아옵니다.',
      zh: '此途從不預告——纜繩總在海面最平靜的夜裡驟然繃斷。你的轉折如一道冷電，瞬間焚去舊圖，照見一座從未標記名字的彼岸。',
      vi: 'Lối đi này chẳng bao giờ báo trước—dây neo đứt phăng vào đúng đêm mặt biển phẳng lặng nhất. Bước ngoặt của bạn ập tới như tia chớp thiêu rụi bản đồ cũ để lộ bờ bến vô danh.',
      hi: 'यह मार्ग कभी पूर्वसूचना नहीं देता—सबसे शांत रात में ही लंगर की रस्सी टूटती है। आपका रूपांतरण उस बिजली जैसा है जो पुराना नक्शा जलाकर एक अनाम तट प्रकट कर दे।',
      es: 'Este signo jamás avisa: la amarra se rompe la noche en que el mar parece más calmo. Tu giro llega como un relámpago que quema el mapa antiguo y revela una costa sin nombre.',
      en: 'This omen gives no warning—the mooring snaps on the calmest night of the year. Your crossing arrives like sheet lightning, burning the old chart to expose an unnamed shore.',
    },
    guidingVow: {
      th: 'สิ่งที่ถูกพัดหายไปในคืนพายุ ล้วนไม่ใช่สิ่งที่ควรแบกข้ามทะเล',
      ja: '嵐の夜に吹き飛ばされたものは、海を越えて運ぶべき荷物ではなかった。',
      ko: '폭풍의 밤에 날아간 것은 애초에 바다 너머로 가져갈 짐이 아니었다.',
      zh: '風暴夜裡被捲走之物，本就不該隨身渡海。',
      vi: 'Những gì bị gió đêm cuốn đi vốn dĩ không thuộc về chuyến vượt biển.',
      hi: 'तूफ़ानी रात में जो उड़ गया, वह सागर पार ले जाने योग्य था ही नहीं।',
      es: 'Lo que la galerna arranca de noche nunca debía cruzar el mar contigo.',
      en: 'Whatever the squall tears loose at midnight was never meant to cross the sea.',
    },
  },
  6: {
    number: 6,
    roman: 'VI',
    title: {
      th: 'ชั่วโมงที่แตกหัก',
      ja: '壊れた時',
      ko: '부서진 시각',
      zh: '碎裂之時',
      vi: 'Giờ Khắc Vỡ Đôi',
      hi: 'टूटा हुआ प्रहर',
      es: 'La Hora Quebrada',
      en: 'The Broken Hour',
    },
    elementalManner: {
      th: 'ด้วยลูกตุ้มที่หยุดนิ่งและเวลาที่หยิบยืมมาจากราตรี',
      ja: '止まった振り子と夜から借りた刻によって',
      ko: '멈춘 진자와 밤에게 빌린 시간으로',
      zh: '以停擺鐘錘與向長夜借來之刻渡行',
      vi: 'Bằng quả lắc ngừng nhịp và khoảnh khắc vay từ đêm thâu',
      hi: 'थमे हुए लोलक और रात्रि से उधार लिए क्षण के साथ',
      es: 'Por péndulo detenido y tiempo prestado',
      en: 'By Halted Pendulum & Borrowed Time',
    },
    symbolicHow: {
      th: 'เข็มนาฬิกาในหอคอยค้างอยู่ระหว่างสองจังหวะ—ชั่วโมงหนึ่งแตกออกเพื่อเปิดรอยแยกให้คุณมองเห็นสิ่งที่ผู้คนเร่งรีบเดินผ่าน ทุกการพลัดพรากและทุกพันธะที่รั้งไว้จะถูกชั่งน้ำหนักในความเงียบนั้น',
      ja: '塔の針は二つの拍のあいだで凍りつきます——一つの時間が砕けることで裂け目が開き、急ぐ者たちが見落とした真実が露わになります。失われた縁も繋ぎ留めた誓いも、その沈黙のなかで量られます。',
      ko: '탑의 시곗바늘이 두 박자 사이에서 멈춰 섭니다—한 시간이 깨어지며 벌어진 틈으로 서두르는 이들이 지나친 진실이 드러납니다. 흩어진 인연과 붙든 약속 모두가 그 정적 속에서 가늠됩니다.',
      zh: '鐘樓的指針停滯在兩記鐘聲的縫隙之間——有一小時在此碎裂，裂口之中映出匆忙世人未曾察覺的真相。所有失落與牽絆，都在那片凝滯的寂靜裡被重新稱量。',
      vi: 'Kim đồng hồ trên tháp khựng lại giữa hai nhịp gõ—một giờ khắc vỡ đôi mở ra khe nứt để bạn thấy điều kẻ vội vã luôn bỏ lỡ. Mọi chia ly lẫn lời buộc ràng đều được cân đo trong khoảng lặng ấy.',
      hi: 'मीनार की सुई दो धड़कनों के बीच ठहर जाती है—एक प्रहर के टूटने से ऐसी दरार खुलती है जहाँ जल्दबाज़ दुनिया की अनदेखी सच्चाई दिखती है। हर विछोह और हर बंधन उसी मौन में तौला जाता है।',
      es: 'La aguja de la torre se detiene entre dos latidos: una hora se quiebra y en su grieta se revela cuanto los apresurados nunca ven. Cada pérdida y cada juramento se miden en ese silencio detenido.',
      en: 'The tower hand stalls between two strokes—one hour fractures open, exposing what hurried eyes walk past. In that suspended crack of night, every bond you kept and every loss you survived is weighed without sound.',
    },
    guidingVow: {
      th: 'ในรอยแยกของชั่วโมงที่แตกหัก สิ่งที่ยังเหลืออยู่คือสิ่งเดียวที่ไม่เคยหลอกลวง',
      ja: '壊れた時の裂け目に残るものだけが、最後まで偽りを持たない。',
      ko: '부서진 시각의 틈에 끝내 남은 것만이 거짓이 없다.',
      zh: '唯獨留在碎裂之時縫隙裡的，才是從未欺瞞之物。',
      vi: 'Trong khe nứt của giờ khắc vỡ đôi, thứ còn ở lại là điều duy nhất không dối trá.',
      hi: 'टूटे हुए प्रहर की दरार में जो शेष रह जाए, वही एकमात्र अटल सत्य है।',
      es: 'En la grieta de la hora quebrada, solo permanece aquello que jamás mintió.',
      en: 'Inside the fracture of a broken hour, only what refuses to lie remains standing.',
    },
  },
  7: {
    number: 7,
    roman: 'VII',
    title: {
      th: 'ระฆังใต้สายหมอก',
      ja: '霧底の鐘',
      ko: '안개 아래의 종',
      zh: '霧底幽鐘',
      vi: 'Tiếng Chuông Dưới Sương Mù',
      hi: 'कोहरे तले घंटाध्वनि',
      es: 'La Campana Bajo la Niebla',
      en: 'The Bell Beneath Fog',
    },
    elementalManner: {
      th: 'ด้วยเสียงกังวานที่มองไม่เห็นที่มาและการเฝ้าดูยามดึก',
      ja: '姿なき響きと深夜の観測によって',
      ko: '보이지 않는 울림과 깊은 밤의 응시로',
      zh: '以無形鐘鳴與午夜守望渡行',
      vi: 'Bằng hồi chuông vô hình và ánh nhìn đêm khuya',
      hi: 'अदृश्य गूँज और निशीथ की सजगता के साथ',
      es: 'Por tañido oculto y guardia nocturna',
      en: 'By Hidden Chime & Night Watch',
    },
    symbolicHow: {
      th: 'คุณได้ยินเสียงระฆังก่อนที่เรือจะมองเห็นแนวหิน ชะตาเมอริเดียนของคุณดำเนินผ่านลางสังหรณ์ที่เงียบเชียบและเย็นเยือก—รู้คำตอบล่วงหน้าเสมอแม้ไม่อาจอธิบายให้ใครฟังได้',
      ja: '船が暗礁を見るより前に、あなたには霧の底から鐘の音が聞こえています。あなたの弧は冷たく澄んだ予感によって導かれ、説明できぬ確信がいつも一歩先を告げます。',
      ko: '배가 암초를 보기 전에 당신은 안개 아래에서 울리는 종소리를 먼저 듣습니다. 차갑고 또렷한 예감이 당신의 호를 이끌며, 설명할 수 없는 확신이 늘 한 걸음 앞서 도착합니다.',
      zh: '船身尚未見礁石，你已先聽見霧底傳來的幽微鐘聲。你的弧線由冷冽而清晰的預感牽引，縱使無從向人解釋，答案總早一步抵達。',
      vi: 'Trước khi con thuyền kịp thấy đá ngầm, bạn đã nghe hồi chuông ngân lên từ đáy sương. Vòng cung của bạn đi theo linh cảm lạnh và sắc—luôn biết trước câu trả lời dù không thể giải thích.',
      hi: 'नाव के चट्टान देखने से पहले ही आप कोहरे के नीचे बजती घंटी सुन लेते हैं। आपका चाप एक शीतल, स्पष्ट पूर्वाभास से चलता है—उत्तर हमेशा एक कदम पहले पहुँच जाता है।',
      es: 'Escuchas la campana antes de que el casco distinga los escollos. Tu arco obedece a un presentimiento frío y exacto: sabes lo que se acerca mucho antes de poder nombrarlo.',
      en: 'You hear the bell long before the hull sights the reef. Your Meridian moves by a cold, unmistakable premonition—knowing what approaches well before anyone else can name it.',
    },
    guidingVow: {
      th: 'จงเชื่อเสียงระฆังที่ดังขึ้นในคืนไร้ดาว มากกว่าเสียงตะโกนในตลาด',
      ja: '星のない夜に響く一打の鐘を、市場の喧騒より信じよ。',
      ko: '별 없는 밤에 울리는 한 번의 종소리를 저잣거리의 외침보다 믿어라.',
      zh: '寧信無星之夜的一聲幽鐘，莫信鬧市的喧嘩。',
      vi: 'Hãy tin một tiếng chuông giữa đêm không sao hơn vạn lời huyên náo ngoài chợ.',
      hi: 'तारे-रहित रात की एक घंटाध्वनि पर बाज़ार के कोलाहल से अधिक विश्वास करें।',
      es: 'Confía más en una campana lejana en noche sin estrellas que en el clamor de la plaza.',
      en: 'Trust one distant chime on a starless night over every voice shouting in the square.',
    },
  },
  8: {
    number: 8,
    roman: 'VIII',
    title: {
      th: 'ตราชั่งหินออบซิเดียน',
      ja: '黒曜の天秤',
      ko: '흑요석 저울',
      zh: '黑曜石天平',
      vi: 'Cán Cân Đá Hắc Diện',
      hi: 'श्याम पाषाण तुला',
      es: 'La Balanza de Obsidiana',
      en: 'The Obsidian Scale',
    },
    elementalManner: {
      th: 'ด้วยเหรียญน้ำหนักจริงและการชำระบัญชีอันเที่ยงตรง',
      ja: '重い硬貨と寸分の狂いなき精算によって',
      ko: '묵직한 주화와 어김없는 정산으로',
      zh: '以沉重鑄幣與嚴密清算渡行',
      vi: 'Bằng đồng tiền nặng ký và phép tính sòng phẳng',
      hi: 'भारी मुद्रा और अचूक लेखा-जोखा के साथ',
      es: 'Por moneda pesada y cuenta exacta',
      en: 'By Heavy Coin & Exact Reckoning',
    },
    symbolicHow: {
      th: 'ไม่มีหนี้ใดในหอสังเกตการณ์ที่ถูกลืม และไม่มีความเสียสละใดที่หายไปเปล่า ตราชั่งสีดำขยับช้าแต่เด็ดขาด—คืนน้ำหนักให้ทุกสิ่งที่คุณแลกมาด้วยความอดทนและบาดแผล',
      ja: '観測室の帳簿から消える貸し借りはなく、無駄に消える犠牲もありません。黒曜の天秤は遅くとも確実に傾き、忍耐と傷で贖った重みを余さず返します。',
      ko: '관측실의 장부에서 지워지는 빚은 없으며, 헛되이 사라지는 대가도 없습니다. 흑요석 저울은 느리지만 어김없이 기울어 인내와 상처로 치른 무게를 정확히 되돌려 줍니다.',
      zh: '觀測室的帳冊從不遺漏任何債與酬，也無一分代價白費。黑曜石天平轉動雖緩卻無情精準，終將你以隱忍與傷痕換來的份量如數歸還。',
      vi: 'Không món nợ nào bị xóa khỏi sổ quan sát, và cũng chẳng có sự đánh đổi nào rơi vào hư vô. Cán cân đá đen nghiêng chậm mà chuẩn xác, trả đủ sức nặng cho mọi điều bạn đã trả giá.',
      hi: 'वेधशाला की बही से न कोई ऋण मिटता है, न कोई त्याग व्यर्थ जाता है। काला तुला धीरे पर अचूक झुकता है—आपके धैर्य और घावों का पूरा मोल लौटाकर रहता है।',
      es: 'Ninguna deuda se borra del registro ni ningún sacrificio cae al vacío. La balanza de obsidiana se inclina despacio pero sin error, devolviendo el peso exacto de cuanto pagaste en silencio.',
      en: 'No debt vanishes from the observatory ledger, and no price paid in silence is lost. The obsidian scale tips slowly and without error, returning the exact weight of all you endured.',
    },
    guidingVow: {
      th: 'ตราชั่งไม่ได้ถามว่าคุณเหนื่อยเพียงใด แต่บันทึกทุกกรัมที่คุณไม่ยอมวางลง',
      ja: '天秤は疲れを問わず、手放さなかった重みのすべてを記憶する。',
      ko: '저울은 피로를 묻지 않고, 끝내 놓지 않은 무게만을 기록한다.',
      zh: '天平不問疲憊，只記下你始終未曾鬆手的每一兩重量。',
      vi: 'Cán cân không hỏi bạn mệt bao nhiêu, chỉ ghi lại từng phần sức nặng bạn đã không buông tay.',
      hi: 'तुला थकान नहीं पूछता, केवल उस हर भार को अंकित करता है जिसे आपने गिरने नहीं दिया।',
      es: 'La balanza no pregunta cuán cansado estás: registra cada gramo que no dejaste caer.',
      en: 'The scale never asks how tired you are; it records every ounce you refused to drop.',
    },
  },
  9: {
    number: 9,
    roman: 'IX',
    title: {
      th: 'เส้นเมอริเดียนสุดท้าย',
      ja: '終端の子午線',
      ko: '마지막 자오선',
      zh: '終末子午線',
      vi: 'Kinh Tuyến Cuối Cùng',
      hi: 'अंतिम मध्याह्न रेखा',
      es: 'El Último Meridiano',
      en: 'The Final Meridian',
    },
    elementalManner: {
      th: 'ด้วยตะเกียงใกล้รุ่งและประตูที่ถูกปลดผนึก',
      ja: '消えゆく灯火と封を解かれた門によって',
      ko: '꺼져가는 등불과 봉인이 풀린 문으로',
      zh: '以將熄提燈與啟封之門渡行',
      vi: 'Bằng ngọn đèn tàn canh và cánh cổng mở niêm',
      hi: 'ढलते दीपक और खुले हुए सील-द्वार के साथ',
      es: 'Por linterna menguante y puerta desellada',
      en: 'By Dying Lantern & Unsealed Gate',
    },
    symbolicHow: {
      th: 'หมายเลขเก้าคือเส้นแบ่งที่เงาทั้งหมดหดสั้นจนหายไปใต้ฝ่าเท้า คุณเดินผ่านการปิดฉากทีละชั้นจนไม่เหลือหน้ากากใดให้ต้องสวมอีก—เหลือเพียงตัวตนเปลือยเปล่าที่ยืนสบตาดวงดาวได้โดยไม่หลบสายตา',
      ja: '九の印は、すべての影が足元へ吸い込まれる境界線です。仮面の層を一つずつ脱ぎ捨てた先で、あなたは何も隠さぬ姿のまま星々を正面から見据えることになります。',
      ko: '아홉 번째 표식은 모든 그림자가 발밑으로 거두어지는 경계입니다. 겹겹이 두른 가면을 벗어 던진 끝에, 당신은 숨길 것 없는 모습으로 별들을 똑바로 마주하게 됩니다.',
      zh: '第九象是萬影收歸足下的界線。你一層層卸下舊日面具與執念，直至身無長物，得以坦然直視群星而不必移開目光。',
      vi: 'Dấu hiệu thứ chín là ranh giới nơi mọi chiếc bóng thu gọn dưới gót chân. Khi trút bỏ từng lớp mặt nạ cũ, bạn đứng trần trụi mà vững vàng nhìn thẳng vào bầu trời sao không chút né tránh.',
      hi: 'नवम चिह्न वह सीमा है जहाँ सारी परछाइयाँ चरणों तले सिमट जाती हैं। हर पुराना आवरण उतर जाने के बाद आप निर्भय होकर सीधे तारों की आँखों में देख पाते हैं।',
      es: 'El noveno signo marca la línea donde toda sombra se recoge bajo los pies. Al desprenderte capa por capa de cada máscara, quedas frente a las estrellas sin nada que ocultar ni temer.',
      en: 'The ninth mark is the line where every shadow shrinks beneath your feet. Layer by layer, the old masks fall away until you stand unguarded beneath the stars, meeting their gaze without flinching.',
    },
    guidingVow: {
      th: 'เมื่อผนึกสุดท้ายคลายออก ไม่มีสิ่งใดในราตรีที่ยังจับกุมคุณได้อีก',
      ja: '最後の封が解かれるとき、夜の何ものももはやあなたを縛れない。',
      ko: '마지막 봉인이 풀릴 때, 밤의 어떤 것도 더는 당신을 묶어 두지 못한다.',
      zh: '最後一道封印解開之刻，長夜再無一物能將你囚留。',
      vi: 'Khi dấu niêm cuối cùng bung mở, chẳng điều gì trong đêm tối còn trói buộc được bạn.',
      hi: 'जब अंतिम मुहर खुलती है, तब रात्रि की कोई भी चीज़ आपको बाँध नहीं सकती।',
      es: 'Cuando cede el último sello, nada en la noche vuelve a retenerte.',
      en: 'Once the final seal gives way, nothing left in the dark can hold you.',
    },
  },
};

const CROSSROADS_ARCHETYPES: { theme: LocalizedText; guidance: LocalizedText }[] = [
  {
    theme: {
      th: 'รอยแยกแห่งการผลัดเปลือก',
      ja: '脱皮の裂け目',
      ko: '허물을 벗는 틈새',
      zh: '蛻殼之隙',
      vi: 'Khe Nứt Lột Xác',
      hi: 'केंचुली उतरने की दरार',
      es: 'Grieta de Muda',
      en: 'Rift of Shedding',
    },
    guidance: {
      th: 'ชื่อเก่าและพันธะที่หมดวาระจะคลายตัวลงอย่างเงียบงัน อย่าฝืนรั้งสิ่งที่ถึงเวลาสิ้นสุด',
      ja: '役目を終えた名や縛りが音もなくほどけます。終わるべきものを無理に引き留めてはなりません。',
      ko: '기한이 다한 이름과 묶임이 소리 없이 풀립니다. 끝나야 할 것을 억지로 붙들지 마세요.',
      zh: '屆期的舊名與舊約將無聲鬆脫，切莫強留本該落幕之物。',
      vi: 'Những ràng buộc đã mãn hạn sẽ tự rời ra trong im lặng—đừng níu giữ điều đã tới hồi kết.',
      hi: 'जिस बंधन की अवधि पूरी हो चुकी है वह मौन ढीला पड़ेगा—अंत को बलपूर्वक मत रोकें।',
      es: 'Viejos nombres y ataduras vencidas ceden sin ruido; no retengas lo que ya cumplió su hora.',
      en: 'Outgrown names and expired ties loosen without warning—do not bar the door to what must end.',
    },
  },
  {
    theme: {
      th: 'จุดบรรจบแห่งคำสาบาน',
      ja: '誓約の交点',
      ko: '서약의 교차점',
      zh: '誓約交會點',
      vi: 'Giao Điểm Lời Thề',
      hi: 'शपथ का संगम',
      es: 'Cruce del Juramento',
      en: 'Conjunction of Vows',
    },
    guidance: {
      th: 'บุคคลหรือถ้อยคำจากอดีตจะหวนกลับมาทาบเส้นทางเดิม การตอบรับหรือปฏิเสธครั้งนี้จะเปลี่ยนเข็มทิศไปอีกหลายปี',
      ja: '過去の人物や言葉が再び軌道と交差します。ここでの諾否が数年先の羅針盤を定めます。',
      ko: '지나간 인연이나 말이 다시 궤도와 맞물립니다. 이번 선택이 앞으로 몇 년의 방향을 바꿉니다.',
      zh: '故人或舊語將再度與你的軌跡交會，此刻的一諾一拒將改寫未來數年的航向。',
      vi: 'Người cũ hoặc lời hẹn xưa sẽ cắt ngang quỹ đạo một lần nữa—câu trả lời lần này đổi hướng nhiều năm tới.',
      hi: 'अतीत का कोई व्यक्ति या वचन फिर पथ पर लौटेगा—यहाँ लिया निर्णय वर्षों की दिशा बदल देगा।',
      es: 'Un rostro o promesa del pasado vuelve a cruzar tu órbita; tu sí o tu no alterará el rumbo durante años.',
      en: 'A figure or promise from an earlier orbit crosses your line again; your answer sets the bearing for years.',
    },
  },
  {
    theme: {
      th: 'หน้าต่างแห่งการชำระน้ำหนัก',
      ja: '精算の窓',
      ko: '정산의 창',
      zh: '清算之窗',
      vi: 'Cửa Sổ Cân Đo',
      hi: 'लेखा-जोखा की खिड़की',
      es: 'Ventana del Ajuste',
      en: 'Window of Reckoning',
    },
    guidance: {
      th: 'สิ่งที่หว่านไว้ในเงามืดจะปรากฏผลชัดในแสงเย็นของหอสังเกตการณ์ เก็บเฉพาะสิ่งที่มีน้ำหนักจริงไว้กับตัว',
      ja: '影のなかで蒔かれたものが冷たい観測光のもとに現れます。確かな重みあるものだけを手元に残してください。',
      ko: '그림자 속에 심어 둔 것들이 서늘한 관측 불빛 아래 드러납니다. 진짜 무게가 있는 것만 남기세요.',
      zh: '暗處埋下的伏筆將在冷冽星光下現形，只留下真正有份量之物。',
      vi: 'Những gì gieo trong bóng tối sẽ lộ rõ dưới ánh đèn lạnh—chỉ giữ lại thứ thật sự có sức nặng.',
      hi: 'छाया में बोया गया बीज वेधशाला के शीतल प्रकाश में प्रकट होगा—केवल वास्तविक भार वाली वस्तु ही रखें।',
      es: 'Lo sembrado en penumbra aparece bajo la luz fría del observatorio; conserva solo lo que pesa de verdad.',
      en: 'What was planted in shadow surfaces beneath cold starlight; keep only what carries real weight.',
    },
  },
  {
    theme: {
      th: 'ยามเงียบก่อนฟ้าเปลี่ยนสี',
      ja: '夜明け前の無音刻',
      ko: '하늘이 바뀌기 전의 정적',
      zh: '破曉前之靜默',
      vi: 'Khoảng Lặng Trước Lúc Đổi Trời',
      hi: 'आकाश बदलने से पूर्व का सन्नाटा',
      es: 'Silencio Antes del Cambio',
      en: 'Watch Before the Turn',
    },
    guidance: {
      th: 'ความคลุมเครือที่ค้างคามานานจะถูกตัดขาดในชั่วข้ามคืน เฝ้าดูสัญญาณเงียบก่อนก้าวข้ามเส้นแบ่ง',
      ja: '長く続いた霧が一夜にして断ち切られます。境界線を跨ぐ前に、無音の合図を見逃さぬように。',
      ko: '오래 머물던 안개가 하룻밤 사이에 걷힙니다. 경계선을 넘기 전 조용한 신호를 주시하세요.',
      zh: '纏繞已久的迷霧將於一夜之間截斷，跨越界線前先辨明無聲之兆。',
      vi: 'Màn sương mờ kéo dài sẽ bị cắt đứt chỉ sau một đêm—hãy lắng nghe tín hiệu lặng trước khi bước qua lằn ranh.',
      hi: 'लंबे समय का धुंधलका एक ही रात में छँटेगा—सीमा पार करने से पहले मौन संकेत पहचान लें।',
      es: 'La bruma prolongada se rasga de la noche a la mañana; observa las señales mudas antes de cruzar el umbral.',
      en: 'A long fog parts overnight; read the quiet omen before you step across the meridian line.',
    },
  },
];

const PLANET_TRIGRAMS = ['SOL', 'LUN', 'MAR', 'MER', 'JUP', 'VEN', 'SAT'];

function parseDobParts(dob: string): { y: number; m: number; d: number } | null {
  if (!dob || !/^\d{4}-\d{2}-\d{2}$/.test(dob)) return null;
  const [y, m, d] = dob.split('-').map(Number);
  if (!y || !m || !d || m < 1 || m > 12 || d < 1 || d > 31) return null;
  const check = new Date(y, m - 1, d);
  if (Number.isNaN(check.getTime())) return null;
  return { y, m, d };
}

function parseBirthTime(raw?: string): { hour: number; minute: number; isCustom: boolean } {
  if (!raw || !/^\d{2}:\d{2}$/.test(raw)) {
    return { hour: 12, minute: 0, isCustom: false };
  }
  const [h, m] = raw.split(':').map(Number);
  if (Number.isNaN(h) || Number.isNaN(m) || h < 0 || h > 23 || m < 0 || m > 59) {
    return { hour: 12, minute: 0, isCustom: false };
  }
  return { hour: h, minute: m, isCustom: true };
}

function digitalRoot1To9(n: number): 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 {
  let v = Math.abs(Math.floor(n));
  while (v > 9) {
    v = String(v)
      .split('')
      .reduce((acc, ch) => acc + Number(ch), 0);
  }
  const clamped = v === 0 ? 9 : v;
  return clamped as 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9;
}

function deterministicHash(seed: string): number {
  let h = 2166136261;
  for (let i = 0; i < seed.length; i++) {
    h ^= seed.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h >>> 0);
}

function computeCalendarCountdown(from: Date, to: Date): MeridianCountdownParts {
  if (to.getTime() <= from.getTime()) {
    return {
      years: 0,
      months: 0,
      days: 0,
      hours: 0,
      minutes: 0,
      seconds: 0,
      formattedDate: '00 : 00 : 00',
      formattedClock: '00:00:00',
      formattedFull: '00 : 00 : 00 : 00:00:00',
    };
  }

  let years = to.getFullYear() - from.getFullYear();
  let months = to.getMonth() - from.getMonth();
  let days = to.getDate() - from.getDate();
  let hours = to.getHours() - from.getHours();
  let minutes = to.getMinutes() - from.getMinutes();
  let seconds = to.getSeconds() - from.getSeconds();

  if (seconds < 0) {
    seconds += 60;
    minutes -= 1;
  }
  if (minutes < 0) {
    minutes += 60;
    hours -= 1;
  }
  if (hours < 0) {
    hours += 24;
    days -= 1;
  }
  if (days < 0) {
    const prevMonthLastDay = new Date(to.getFullYear(), to.getMonth(), 0).getDate();
    days += prevMonthLastDay;
    months -= 1;
  }
  if (months < 0) {
    months += 12;
    years -= 1;
  }

  const yy = String(Math.max(0, years)).padStart(2, '0');
  const mm = String(Math.max(0, months)).padStart(2, '0');
  const dd = String(Math.max(0, days)).padStart(2, '0');
  const hh = String(Math.max(0, hours)).padStart(2, '0');
  const mi = String(Math.max(0, minutes)).padStart(2, '0');
  const ss = String(Math.max(0, seconds)).padStart(2, '0');

  return {
    years: Math.max(0, years),
    months: Math.max(0, months),
    days: Math.max(0, days),
    hours: Math.max(0, hours),
    minutes: Math.max(0, minutes),
    seconds: Math.max(0, seconds),
    formattedDate: `${yy} : ${mm} : ${dd}`,
    formattedClock: `${hh}:${mi}:${ss}`,
    formattedFull: `${yy} : ${mm} : ${dd} : ${hh}:${mi}:${ss}`,
  };
}

const LOCALE_BY_LANG: Record<Language, string> = {
  th: 'th-TH',
  ja: 'ja-JP',
  ko: 'ko-KR',
  zh: 'zh-TW',
  vi: 'vi-VN',
  hi: 'hi-IN',
  es: 'es-ES',
  en: 'en-US',
};

function formatMonthYear(date: Date, lang: Language): string {
  try {
    return new Intl.DateTimeFormat(LOCALE_BY_LANG[lang], {
      month: 'short',
      year: 'numeric',
    }).format(date);
  } catch {
    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
  }
}

export function computeMeridianReading(
  dob: string,
  birthTime: string = '',
  gender: GenderOption = 'unspecified',
  displayName: string = '',
  lang: Language = 'en',
  now: Date = new Date()
): MeridianReading | null {
  const parsed = parseDobParts(dob);
  const chronicle = buildLifeChronicle(dob, gender, displayName, lang, now);
  if (!parsed || !chronicle) return null;

  const bt = parseBirthTime(birthTime);
  const birthInstant = new Date(parsed.y, parsed.m - 1, parsed.d, bt.hour, bt.minute, 0);

  // Deterministic symbolic Meridian horizon (anchored on Uranus 84y harmonic + Life Path & birth-hour degree)
  const seed = `${dob}|${bt.isCustom ? `${bt.hour}:${bt.minute}` : 'noon'}|${chronicle.astro.lifePathNumber}`;
  const hash = deterministicHash(seed);
  const baseSpanYears = 84 + (hash % 15); // Symbolic 84..98 year celestial arc
  const extraMonths = (hash >> 4) % 12;
  const extraDays = (hash >> 8) % 27;
  const extraHours = (hash >> 12) % 24;
  const extraMinutes = (hash >> 16) % 60;
  const extraSeconds = (hash >> 20) % 60;

  let horizonSpanYears = baseSpanYears;
  let isExtendedStarlightArc = false;
  let horizonDate = new Date(
    parsed.y + horizonSpanYears,
    parsed.m - 1 + extraMonths,
    parsed.d + extraDays,
    (bt.hour + extraHours) % 24,
    (bt.minute + extraMinutes) % 60,
    extraSeconds
  );

  // If visitor has already surpassed the primary Uranus-Saturn symbolic arc, enter an Extended Starlight Arc
  while (horizonDate.getTime() <= now.getTime() + 86400000 * 30) {
    horizonSpanYears += 12;
    isExtendedStarlightArc = true;
    horizonDate = new Date(
      parsed.y + horizonSpanYears,
      parsed.m - 1 + extraMonths,
      parsed.d + extraDays,
      (bt.hour + extraHours) % 24,
      (bt.minute + extraMinutes) % 60,
      extraSeconds
    );
  }

  const countdown = computeCalendarCountdown(now, horizonDate);

  const totalSpanMs = Math.max(1, horizonDate.getTime() - birthInstant.getTime());
  const elapsedMs = Math.max(0, now.getTime() - birthInstant.getTime());
  const arcElapsedPercent = Math.max(
    0.1,
    Math.min(99.9, Number(((elapsedMs / totalSpanMs) * 100).toFixed(2)))
  );
  const arcRemainingPercent = Number((100 - arcElapsedPercent).toFixed(2));

  // Deterministic Passage Sign (1–9)
  const digitSum =
    parsed.y +
    parsed.m * 3 +
    parsed.d * 7 +
    chronicle.astro.lifePathNumber * 5 +
    chronicle.astro.weekday.forceNumber +
    (bt.isCustom ? bt.hour * 2 + Math.floor(bt.minute / 10) : 0);
  const passageNum = digitalRoot1To9(digitSum);
  const passageSign = PASSAGE_SIGNS[passageNum];

  // Next Crossroads Window (always strictly in the future, 3 to 28 months from now)
  const monthsOffset = 3 + ((hash + parsed.d + (bt.isCustom ? bt.hour : 0)) % 25);
  const crossroadsStart = new Date(now.getFullYear(), now.getMonth() + monthsOffset, Math.min(28, parsed.d));
  const crossroadsEnd = new Date(crossroadsStart.getFullYear(), crossroadsStart.getMonth() + 3, Math.min(28, parsed.d));
  const diffDays = Math.max(1, Math.round((crossroadsStart.getTime() - now.getTime()) / 86400000));
  const approxMonths = Math.max(1, Math.round(diffDays / 30.4375));
  const crossroadsArchetype = CROSSROADS_ARCHETYPES[(passageNum + parsed.m) % CROSSROADS_ARCHETYPES.length];

  const crossroads: MeridianCrossroadsWindow = {
    windowLabel: `${formatMonthYear(crossroadsStart, lang)} — ${formatMonthYear(crossroadsEnd, lang)}`,
    monthsAway: approxMonths,
    daysAway: diffDays,
    theme: crossroadsArchetype.theme,
    guidance: crossroadsArchetype.guidance,
  };

  // Observatory Ledger Code
  const planetCode = PLANET_TRIGRAMS[chronicle.astro.weekday.dayIndex % PLANET_TRIGRAMS.length];
  const hourTag = bt.isCustom ? `H${String(bt.hour).padStart(2, '0')}` : 'H12';
  const checksum = String((hash % 899) + 100);
  const ledgerCode = `MRD-${String(parsed.y).slice(-2)}${String(parsed.m).padStart(2, '0')}${String(parsed.d).padStart(2, '0')}-P${passageNum}-${planetCode}·${hourTag}·${checksum}`;

  // Celestial Bearing coordinate (e.g., 214.6° E · Arc 34.7%)
  const bearingDeg = ((hash % 3600) / 10).toFixed(1);
  const celestialBearing = `${bearingDeg}° · ${planetCode}`;

  const cleanName = displayName.trim();
  const spokenMap: Record<Language, string> = {
    th: `${cleanName ? `ถึงคุณ${cleanName} — ` : ''}ยินดีต้อนรับสู่หอสังเกตการณ์เมอริเดียน จนถึงวันนี้คุณเดินผ่านแสงสว่างแห่งชีวิตมาแล้ว ${chronicle.years} ปี ${chronicle.months} เดือน ${chronicle.days} วัน เส้นโค้งเมอริเดียนเชิงสัญลักษณ์เบื้องหน้ายังคงเปิดอยู่ ${countdown.years} ปี ${countdown.months} เดือน ${countdown.days} วัน สัญลักษณ์แห่งการเดินทางของคุณคือหมายเลข ${passageSign.number} ${passageSign.title.th} — ${passageSign.symbolicHow.th} หน้าต่างทางแยกถัดไปของคุณอยู่ในช่วง ${crossroads.windowLabel} ภายใต้รหัสบันทึก ${ledgerCode}`,
    ja: `${cleanName ? `${cleanName}さんへ — ` : ''}メリディアン観測室へようこそ。これまで歩まれた光の歳月は${chronicle.years}年${chronicle.months}ヶ月${chronicle.days}日。象徴的なメリディアン弧には${countdown.years}年${countdown.months}ヶ月${countdown.days}日が開かれています。通過の印は第${passageSign.number}印「${passageSign.title.ja}」。${passageSign.symbolicHow.ja} 次の分岐窓は${crossroads.windowLabel}です。`,
    ko: `${cleanName ? `${cleanName}님, ` : ''}메리디안 관측실에 오신 것을 환영합니다. 지금까지 지나온 살아있는 빛의 세월은 ${chronicle.years}년 ${chronicle.months}개월 ${chronicle.days}일이며, 상징적 메리디안의 호는 ${countdown.years}년 ${countdown.months}개월 ${countdown.days}일이 열려 있습니다. 당신의 통과 표식은 제${passageSign.number}표식 '${passageSign.title.ko}'입니다. ${passageSign.symbolicHow.ko} 다음 교차로 창은 ${crossroads.windowLabel}입니다.`,
    zh: `${cleanName ? `${cleanName}，你好。` : ''}歡迎來到子午線觀測台。你已走過 ${chronicle.years} 年 ${chronicle.months} 個月 ${chronicle.days} 天的生命之光，前方的象徵子午弧線仍展開著 ${countdown.years} 年 ${countdown.months} 個月 ${countdown.days} 天。你的渡行徵象為第 ${passageSign.number} 象「${passageSign.title.zh}」。${passageSign.symbolicHow.zh} 下一個轉折之窗落於 ${crossroads.windowLabel}。`,
    vi: `${cleanName ? `${cleanName} thân mến, ` : ''}chào mừng đến Đài Quan Sát Kinh Tuyến. Bạn đã đi qua ${chronicle.years} năm ${chronicle.months} tháng ${chronicle.days} ngày ánh sáng sống động, và vòng cung biểu tượng phía trước còn mở rộng ${countdown.years} năm ${countdown.months} tháng ${countdown.days} ngày. Dấu Hiệu Chuyển Bước của bạn là số ${passageSign.number}, ${passageSign.title.vi}. ${passageSign.symbolicHow.vi} Cửa sổ ngã rẽ kế tiếp mở vào ${crossroads.windowLabel}.`,
    hi: `${cleanName ? `प्रिय ${cleanName}, ` : ''}मध्याह्न वेधशाला में आपका स्वागत है। आपने अब तक ${chronicle.years} वर्ष, ${chronicle.months} माह और ${chronicle.days} दिन का जीवन-प्रकाश तय किया है, और प्रतीकात्मक मध्याह्न चाप अभी ${countdown.years} वर्ष, ${countdown.months} माह और ${countdown.days} दिन आगे खुला है। आपका पड़ाव चिह्न संख्या ${passageSign.number}, ${passageSign.title.hi} है। ${passageSign.symbolicHow.hi} अगला मोड़ ${crossroads.windowLabel} में खुलेगा।`,
    es: `${cleanName ? `${cleanName}, ` : ''}bienvenido al Observatorio Meridiano. Has recorrido ${chronicle.years} años, ${chronicle.months} meses y ${chronicle.days} días de Luz Viva, y tu arco meridiano simbólico permanece abierto por ${countdown.years} años, ${countdown.months} meses y ${countdown.days} días. Tu Signo de Tránsito es el número ${passageSign.number}, ${passageSign.title.es}. ${passageSign.symbolicHow.es} Tu próxima encrucijada se abre entre ${crossroads.windowLabel}.`,
    en: `${cleanName ? `${cleanName}, ` : ''}welcome to the Meridian Observatory. You have walked ${chronicle.years} years, ${chronicle.months} months, and ${chronicle.days} days of Living Light, and your symbolic Meridian arc opens ${countdown.years} years, ${countdown.months} months, and ${countdown.days} days ahead. Your Passage Sign is number ${passageSign.number}, ${passageSign.title.en}. ${passageSign.symbolicHow.en} Your next crossroads window arrives ${crossroads.windowLabel}.`,
  };

  return {
    dob,
    birthTime: bt.isCustom ? `${String(bt.hour).padStart(2, '0')}:${String(bt.minute).padStart(2, '0')}` : '',
    hasCustomBirthHour: bt.isCustom,
    displayName: cleanName,
    chronicle,
    horizonDate,
    horizonSpanYears,
    isExtendedStarlightArc,
    countdown,
    arcElapsedPercent,
    arcRemainingPercent,
    passageSign,
    crossroads,
    ledgerCode,
    celestialBearing,
    spokenNarration: spokenMap[lang],
  };
}
