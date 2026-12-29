/* ============================================================
 * 案件审讯室 · 六起原创案件(不再是名著改编)
 * 每案 5 轮,16 个目标词(词条见 data/words.js,一案一组、互不重复)。
 * ============================================================ */
window.CASES.register({

cases: [

/* ============================================================
 * CASE-01 夜班收银台
 * ============================================================ */
{
  id:"store", order:0, no:"CASE-01", place:"城南 24 小时便利店 · 凌晨 2:10",
  title:"夜班收银台", titleEn:"The Missing Cash",
  role:"夜班店员 陈米娅",
  charge:"收银机里少了 800 元。当晚只有你一个人值班,监控又刚好黑屏了十分钟。",
  hook:"你确实两天没合眼了。可你醒来时,储物柜里多了一个装满现金的信封。",
  officer:"male",
  targetWords:["shift","clerk","register","shortage","footage","blackout","doze","locker","receipt","audit","borrow","repay","panic","accuse","alibi","evidence"],
  account:[
    { en:"My name is Mia Chen. I work the night [[shift]] at a 24-hour store. At 2 a.m. the [[register]] was short by 800 yuan. I was the only [[clerk]] on duty, and the key to the cash drawer was in my pocket.",
      zh:"我叫陈米娅,在一家 24 小时便利店上夜班。凌晨两点,收银机里少了 800 元。当晚只有我一个店员值班,收银抽屉的钥匙就在我口袋里。" },
    { en:"I had not slept for two days. Around midnight I began to [[doze]] standing up. The security [[footage]] has a [[blackout]] for ten minutes — exactly when the money disappeared. I remember a customer in a grey coat, a [[receipt]] I did not print, and then nothing.",
      zh:"我已经两天没睡了。午夜前后,我开始站着打瞌睡。店里的监控录像刚好黑屏了十分钟——正是钱不见的那十分钟。我只记得一个穿灰大衣的顾客、一张不是我打印的小票,然后就是一片空白。" },
    { en:"This morning I found an envelope of cash in my [[locker]]. I told myself it was money I had [[borrow|borrowed]] to [[repay]] a debt, but I cannot remember taking it. I did not want to [[panic]] in front of the manager. I know how this looks: the [[evidence]] points at me, and I have no real [[alibi]]. If you [[accuse]] me, I cannot even say you are wrong. An [[audit]] will show the [[shortage]]; what it cannot show is whether I meant to steal it.",
      zh:"今天早上,我在储物柜里发现了一个装满现金的信封。我告诉自己,那是我借来还债的钱,可我并不记得自己拿过它。我不想在经理面前慌作一团。我知道这看起来像什么:证据都指向我,我也没有真正的不在场证明。你们要是指控我,我甚至没法说你们错了。审计会查出少了多少钱;可它查不出,我到底是不是有意偷的。" }
  ],
  rounds:[
    {
      id:"s1", goal:"说明你是否独自值班、有没有偷钱的打算",
      question:"You were the only clerk on duty, and the register was short. Did you take the money?",
      questionZh:"当晚只有你一个店员值班,收银机又少了钱。钱是你拿的吗?",
      focus:["shift","clerk","register"],
      facts:[
        { id:"f1", label:"你独自值夜班,收银机一直就在你面前", weight:1, phrases:["I was the only clerk on duty","I worked the night shift alone","I was the only clerk on the night shift","the register was in front of me all night"] },
        { id:"f2", label:"你没有偷钱的计划", weight:1, phrases:["I did not plan to take the money","I had no plan to steal","I never meant to steal it","I am not a thief"] },
        { id:"f3", label:"你两天没睡,判断力很差", weight:1, phrases:["I had not slept for two days","I was exhausted and could not think clearly","I had been awake for two days","I could not think clearly after two days without sleep"] }
      ],
      flags:[
        { id:"x1", label:"声称钱少了时你根本不在店里", phrases:["I was not in the store when the money disappeared","I had left the store before the shortage","I was not there at all"], delta:8 }
      ],
      model:"I was the only clerk on duty; I worked the night shift alone with the register in front of me. I did not plan to take the money; I had not slept for two days and could not think clearly. That is why I cannot fully trust my own memory.",
      modelZh:"当晚只有我一个店员值班,我一个人上夜班,收银机一直就在我面前。我并没有打算拿那笔钱;我两天没睡,根本没法清醒思考。所以我现在也不敢完全相信自己的记忆。"
    },
    {
      id:"s2", goal:"讲清你打瞌睡、监控黑屏和那十分钟里记得的细节",
      question:"You dozed off and the footage has a blackout. Tell me exactly what happened in those ten minutes.",
      questionZh:"你打瞌睡,监控又恰好黑屏。把那十分钟里发生的事原原本本告诉我。",
      focus:["doze","blackout","footage"],
      facts:[
        { id:"f1", label:"你站着打瞌睡,随后失去意识", weight:1, phrases:["I began to doze","I dozed off standing up","I began to doze standing up","I had a complete blackout"] },
        { id:"f2", label:"监控恰好黑屏十分钟", weight:1, phrases:["the footage has a blackout","the camera went dark for ten minutes","there is no footage of those ten minutes","the security camera stopped working"] },
        { id:"f3", label:"你只记得一个穿灰大衣的顾客和一张没打印的小票", weight:1, phrases:["I remember a customer in a grey coat","a receipt I did not print","a man in a grey coat came in","I saw a receipt that was not mine"] }
      ],
      flags:[
        { id:"x1", label:"说自己整晚都很清醒", phrases:["I was awake all night","I never dozed off","I did not fall asleep"], delta:8 }
      ],
      model:"I began to doze standing up, and then I had a complete blackout. The footage has a blackout for ten minutes, so the camera cannot help us. I only remember a customer in a grey coat and a receipt I did not print.",
      modelZh:"我开始站着打瞌睡,接着意识就断了。监控刚好黑屏了十分钟,所以摄像头帮不上忙。我只记得一个穿灰大衣的顾客,还有一张不是我打印的小票。"
    },
    {
      id:"s3", goal:"解释储物柜里的现金,以及你记不记得从收银机里拿钱",
      question:"There was cash in your locker. Did you borrow it, or did you steal it?",
      questionZh:"你的储物柜里有现金。那是你借的,还是偷的?",
      focus:["locker","borrow","repay"],
      facts:[
        { id:"f1", label:"你在储物柜里发现一封装着现金的信封", weight:1, phrases:["I found an envelope of cash in my locker","there was cash in my locker","I found the money in my locker","an envelope of cash was in my locker"] },
        { id:"f2", label:"你原以为那是自己借来还债的钱", weight:1, phrases:["I thought it was money I had borrowed","I meant to repay a debt","I thought it was a loan","I believed I had borrowed it to repay a debt"] },
        { id:"f3", label:"你记不清有没有从收银机里拿钱", weight:1, phrases:["I cannot remember taking it","I do not remember taking the money","I cannot say whether I took it","my memory of that minute is blank"] }
      ],
      flags:[
        { id:"x1", label:"承认早就计划好偷钱", phrases:["I planned to steal the money","I stole it on purpose","I took the cash to keep it"], delta:10 }
      ],
      model:"I found an envelope of cash in my locker. I thought it was money I had borrowed to repay a debt, and I told myself it was a loan. But I cannot remember taking it from the register, so I cannot say whether I am guilty.",
      modelZh:"我在储物柜里发现了一封装着现金的信封。我以为那是我借来还债的钱,还告诉自己那只是一笔借款。可我不记得自己从收银机里拿过钱,所以我也说不清自己到底有没有罪。"
    },
    {
      id:"s4", goal:"解释那张小票、你为何慌张,以及审计能证明和不能证明什么",
      question:"A receipt you did not print, and a shortage an audit will confirm. Why did you panic?",
      questionZh:"一张不是你打印的小票,一笔审计一查就清楚的短款。你当时为什么慌?",
      focus:["receipt","panic","audit","shortage"],
      facts:[
        { id:"f1", label:"那张小票不是你打印的", weight:1, phrases:["I did not print that receipt","the receipt was not mine","I never printed that receipt","that receipt came from another register"] },
        { id:"f2", label:"发现短款后你慌了,没敢报告", weight:1, phrases:["I panicked when I saw the shortage","I was too frightened to report it","I did not tell the manager","I hid the problem from my manager"] },
        { id:"f3", label:"审计能查出短款,却查不出你是不是故意的", weight:1, phrases:["the audit will show the shortage","an audit will find the missing money","the audit cannot show what I intended","the shortage will be plain in the audit"] }
      ],
      flags:[
        { id:"x1", label:"说那张小票是你亲手打印的", phrases:["I printed that receipt myself","I printed it before I dozed off"], delta:10 }
      ],
      model:"I did not print that receipt, and it was not mine. I panicked when I saw the shortage and was too frightened to report it. The audit will show the shortage, but it cannot show what I intended.",
      modelZh:"那张小票不是我打印的,也不是我的。看到钱少了,我慌了神,害怕得不敢上报。审计会查出短款,却查不出我当时到底是怎么想的。"
    },
    {
      id:"s5", goal:"面对证据和不在场证明的缺失,说明你的态度和请求",
      question:"The evidence points at you, and you have no alibi. If I accuse you, what is your answer?",
      questionZh:"证据都指向你,你也没有不在场证明。如果我指控你,你怎么回答?",
      focus:["evidence","alibi","accuse"],
      facts:[
        { id:"f1", label:"证据都指向你,你不否认", weight:1, phrases:["the evidence points at me","I do not deny the evidence","the evidence is against me","I cannot explain the evidence"] },
        { id:"f2", label:"你拿不出不在场证明", weight:1, phrases:["I have no alibi","I cannot prove where I was","no one can confirm my story","I have no witness"] },
        { id:"f3", label:"你请求查黑屏监控和灰大衣顾客", weight:1, phrases:["please check the blackout","please find the customer in the grey coat","look into the missing footage","the customer in the grey coat may explain it"] }
      ],
      flags:[
        { id:"x1", label:"承认自己是有意偷钱", phrases:["I stole the money on purpose","I meant to steal it","I took it for myself"], delta:10 }
      ],
      model:"I do not deny the evidence, and I cannot prove where I was, so I have no alibi. If you accuse me, I will not argue that the evidence looks bad. But please check the blackout and find the customer in the grey coat.",
      modelZh:"我不否认这些证据,也没法证明自己当时在哪里,所以我没有不在场证明。你们要指控我,我也不会说这些证据看起来不糟。但请查一查那次黑屏,找到那个穿灰大衣的顾客。"
    }
  ],
  truth:"钱确实是你拿的,但并不是预谋。两天没睡的你意识断了几分钟,那个穿灰大衣的顾客走后,你在半梦半醒间把收银机里的钱塞进信封,想先拿去还债,之后却把这段记忆整个抹掉了。小票和灰大衣顾客都是真的,监控黑屏却只是巧合。你不是一个处心积虑的贼,却也没法说自己完全无辜。",
  endings:{
    cleared:"你走出便利店时,天刚亮。审计报告还没出来,但至少今天,没人能证明那个信封是你有意拿的。你看着自己的手,第一次觉得它有点陌生。",
    inconclusive:"他们放你回家,却收走了储物柜的钥匙。经理说钱的事还会再查。你熬了一整夜,却怎么也想不起那十分钟里自己到底做了什么。",
    arrested:"警车带你离开时,早班店员正来接班。收银机修好了,监控也恢复了;只有那十分钟,永远留在了黑暗里。"
  }
},

/* ============================================================
 * CASE-02 消失的手表
 * ============================================================ */
{
  id:"flat", order:1, no:"CASE-02", place:"青禾合租公寓 3 栋 · 周五夜",
  title:"消失的手表", titleEn:"The Missing Watch",
  role:"合租室友 林妮娜",
  charge:"室友的金表从带锁的抽屉里不翼而飞。当晚只有你在家,而你已经欠了三个月房租。",
  hook:"你听见她房间里有动静,却锁上了自己的门。走廊里那个邻居,你连名字都不知道。",
  officer:"female",
  targetWords:["flatmate","rent","landlord","spare","drawer","valuables","quarrel","apologize","lend","pawn","debt","deny","witness","neighbour","suspicious","confront"],
  account:[
    { en:"I am Nina Lin. I share a flat with two [[flatmate|flatmates]], Chloe and Mark. Life here is mostly quiet, except that I am three months behind on my [[rent]]. Our [[landlord]] has been calling me every day.",
      zh:"我叫林妮娜,和两个室友克洛伊、马克合租一套公寓。日子大多很平静,除了我已经欠了三个月房租。房东每天都打电话催我。" },
    { en:"Chloe keeps a gold watch and other [[valuables]] in a locked [[drawer]] in her room. Only Chloe and the landlord have a [[spare]] key. Last Friday Chloe and I had a sharp [[quarrel]] about the rent. I said things I should not have said, and I did not [[apologize]].",
      zh:"克洛伊把一块金表和其他贵重物品锁在她房间的抽屉里。只有她和房东有备用钥匙。上周五,我和克洛伊为房租大吵了一架。我说了些不该说的话,也没有道歉。" },
    { en:"That night I was alone in the flat. I had asked my brother to [[lend]] me money; I was terrified I would have to [[pawn]] something to pay my [[debt]]. Around ten, I heard a sound in Chloe's room. I saw a man I did not know in the hallway — a [[neighbour]] I had never met. I did not [[confront]] him; I locked my door. I know how [[suspicious]] this makes me. I have not seen the watch since, and I cannot [[deny]] that I needed money. If you need a [[witness]], ask the man in the hallway — if you can find him.",
      zh:"那晚只有我一个人在家。我请哥哥借钱给我;我害怕自己不得不典当点什么来还债。十点左右,我听见克洛伊房间里有动静。我看见走廊里有个不认识的男人——一个我从未见过的邻居。我没有上前质问他,而是锁上了自己的门。我知道这让我显得多可疑。从那以后我再没见过那块表,我也无法否认自己当时需要钱。如果你们要证人,就去问走廊里那个男人吧——如果你们找得到他。" }
  ],
  rounds:[
    {
      id:"f1", goal:"说明你和室友的关系、欠租情况,以及争吵是否让你动了偷念",
      question:"You were three months behind on rent, and you had a quarrel with Chloe. Did you take her watch?",
      questionZh:"你欠了三个月房租,又和克洛伊大吵了一架。她的手表是你拿的吗?",
      focus:["flatmate","rent","quarrel"],
      facts:[
        { id:"f1", label:"你和克洛伊是合租室友", weight:1, phrases:["I am Chloe's flatmate","Chloe and I are flatmates","Chloe and I share a flat","we share a flat"] },
        { id:"f2", label:"你欠了三个月房租", weight:1, phrases:["I was three months behind on rent","I owed three months of rent","I owed my landlord three months of rent","I had not paid my rent for three months"] },
        { id:"f3", label:"争吵不代表你会偷,你没拿手表", weight:1, phrases:["I did not take the watch","a quarrel is not a theft","arguing does not make me a thief","I never touched her watch"] }
      ],
      flags:[
        { id:"x1", label:"承认因房租想拿手表抵债", phrases:["I wanted to take the watch for the rent","I planned to pawn her watch","I took the watch to pay my rent"], delta:10 }
      ],
      model:"I am Chloe's flatmate, and I was three months behind on rent. We did have a quarrel about it, but I did not take the watch. A quarrel is not a theft, and I never touched her watch.",
      modelZh:"我是克洛伊的室友,确实欠了三个月房租。我们是为这事吵过一架,但手表不是我拿的。吵架不等于偷窃,我从来没碰过她的表。"
    },
    {
      id:"f2", goal:"解释备用钥匙、上锁的抽屉,以及你听见动静后做了什么",
      question:"Only you and the landlord have a spare key to a locked drawer full of valuables. How did the watch disappear?",
      questionZh:"只有你和房东有备用钥匙,抽屉里锁着贵重物品。手表怎么会不见?",
      focus:["spare","drawer","valuables"],
      facts:[
        { id:"f1", label:"备用钥匙在房东手里,你没有拿", weight:1, phrases:["only Chloe and the landlord have a spare key","the spare key was still with the landlord","the keys never left the landlord","I did not have a spare key"] },
        { id:"f2", label:"手表和贵重物品放在上锁的抽屉里", weight:1, phrases:["Chloe kept her valuables in a locked drawer","the watch was in her locked drawer","the drawer was locked","the valuables were in a locked drawer"] },
        { id:"f3", label:"你听到房间里有动静,但没有进去", weight:1, phrases:["I heard a sound in her room","I heard something in her room","I did not go into her room","I stayed outside her room"] }
      ],
      flags:[
        { id:"x1", label:"说抽屉根本没有锁", phrases:["the drawer was not locked","the drawer had no lock","I opened the unlocked drawer"], delta:8 }
      ],
      model:"Chloe kept her valuables in a locked drawer, and the spare key was still with the landlord. I did not have a spare key. I heard a sound in her room, but I did not go in.",
      modelZh:"克洛伊把贵重物品放在上锁的抽屉里,备用钥匙一直在房东那儿。我并没有备用钥匙。我听见她房里有动静,但没有进去。"
    },
    {
      id:"f3", goal:"说明你向谁借钱、有没有典当东西,以及你欠的到底是什么债",
      question:"You needed money badly. Did you borrow from your brother, or pawn something to pay the debt?",
      questionZh:"你当时非常缺钱。你是向哥哥借了钱,还是当了什么东西来还债?",
      focus:["lend","pawn","debt"],
      facts:[
        { id:"f1", label:"你请哥哥借钱给你", weight:1, phrases:["I asked my brother to lend me money","my brother agreed to lend me money","I wanted to borrow money from my brother","I asked him for a loan"] },
        { id:"f2", label:"你怕自己得典当东西,但并没有典当", weight:1, phrases:["I was afraid I would have to pawn something","I thought of pawning my own things","I feared I would have to pawn something","I did not pawn anything"] },
        { id:"f3", label:"你欠的是三个月房租", weight:1, phrases:["I owed three months of rent","my debt was three months of rent","I was in debt to my landlord","I had a debt of three months' rent"] }
      ],
      flags:[
        { id:"x1", label:"承认已经把手表典当了", phrases:["I pawned the watch","I took the watch to a pawn shop","the watch is at the pawn shop"], delta:12 }
      ],
      model:"I asked my brother to lend me money. I was afraid I would have to pawn something to pay my debt, but I did not pawn anything. My debt was three months of rent.",
      modelZh:"我请哥哥借钱给我。我当时怕自己不得不典当点什么来还债,但我并没有典当任何东西。我欠的是三个月房租。"
    },
    {
      id:"f4", goal:"重新描述走廊里的邻居,以及为什么他既是嫌疑人又是唯一的证人",
      question:"A suspicious neighbour, a witness you cannot name. Tell me again what you saw in the hallway.",
      questionZh:"一个可疑的邻居,一个你叫不出名字的证人。把你在大厅看见的再说一遍。",
      focus:["neighbour","witness","suspicious"],
      facts:[
        { id:"f1", label:"你看见一个不认识的邻居站在走廊", weight:1, phrases:["I saw a neighbour I did not know","a neighbour was standing in the hallway","I saw a man in the hallway","a stranger was in the hallway"] },
        { id:"f2", label:"你没有上前质问,锁了自己的门", weight:1, phrases:["I did not confront him","I locked my door","I did not speak to him","I stayed in my room"] },
        { id:"f3", label:"那个邻居是唯一的证人", weight:1, phrases:["the neighbour is the only witness","there is no other witness","no one else saw him","I am the only one who saw him"] }
      ],
      flags:[
        { id:"x1", label:"说当晚没有任何人来过", phrases:["no one came to the flat that night","nobody was in the hallway","I saw nobody that night"], delta:8 }
      ],
      model:"I saw a neighbour I did not know standing in the hallway. He was suspicious, but I did not confront him; I locked my door. The neighbour is the only witness I can name, and no one else saw him.",
      modelZh:"我看见一个不认识的邻居站在走廊里。他很可疑,但我没有上前质问,而是锁上了门。我能说出的证人只有这个邻居,没有别人看见他。"
    },
    {
      id:"f5", goal:"回应你急需用钱这件事,解释房东、对质和道歉",
      question:"You have not denied that you needed money. Why should I believe you rather than accuse you?",
      questionZh:"你并不否认自己缺钱。我凭什么相信你,而不是指控你?",
      focus:["landlord","deny","confront","apologize"],
      facts:[
        { id:"f1", label:"你不否认自己缺钱", weight:1, phrases:["I do not deny that I needed money","I needed money, and I do not deny it","I admit I was short of money","I was in debt, I admit it"] },
        { id:"f2", label:"房东有备用钥匙,你愿意当面对质", weight:1, phrases:["the landlord has a spare key","I did not call the landlord that night","I am ready to confront him","I am willing to face the landlord with you"] },
        { id:"f3", label:"你为争吵道歉,但偷窃是另一回事", weight:1, phrases:["I want to apologize to Chloe","I am sorry for the quarrel","I owe Chloe an apology","I apologize for what I said"] }
      ],
      flags:[
        { id:"x1", label:"承认偷了手表", phrases:["I stole the watch","I took the watch","I am the real thief"], delta:12 }
      ],
      model:"I do not deny that I needed money, and I was in debt, I admit it. The landlord has a spare key, and I am ready to confront him with you. I want to apologize to Chloe for the quarrel, but I did not steal the watch.",
      modelZh:"我不否认自己需要钱,我承认我欠了债。房东有备用钥匙,我也愿意当着你们的面和他对质。我想为那场争吵向克洛伊道歉,但手表不是我偷的。"
    }
  ],
  truth:"手表是那个“邻居”拿走的。他是房东的侄子,手里有一把没登记在册的备用钥匙,上周五趁你们都不注意配了一把。妮娜听见的动静是真的,她锁门也是真的——她只是太害怕、也太缺钱,所以不敢把事情说清楚。她欠租、吵架、想过典当,这些都是真的;但抽屉不是她打开的,手表也不在她手里。",
  endings:{
    cleared:"你回到家时,克洛伊坐在客厅里。你们谁都没先开口,但你把那句迟到的道歉说了出来。手表还没找到,可至少你的名字不再和它绑在一起。",
    inconclusive:"他们没有拘留你,却让你暂时别搬走。你回到房间,看见自己的抽屉好好地关着——可你还是忍不住想,如果那晚自己打开了门,会怎样。",
    arrested:"你被带走时,走廊的灯坏了。没有人看见那个邻居,也没有人再来问过他。"
  }
},

/* ============================================================
 * CASE-03 深夜跳车
 * ============================================================ */
{
  id:"ride", order:2, no:"CASE-03", place:"滨江大道 · 深夜 23:40",
  title:"深夜跳车", titleEn:"The Midnight Jump",
  role:"网约车司机 陈屿",
  charge:"女乘客从行驶中的车上跳下,头部受伤。她指控你故意偏航,并抓住她的手腕袭击她。",
  hook:"你确实伸手抓了她。可你是想拉她回来,还是想把她推下去?那一刻只有你知道——而你现在也不确定了。",
  officer:"male",
  targetWords:["passenger","destination","route","detour","seatbelt","dashcam","brake","swerve","hazard","emergency","grab","injury","assault","complaint","fare","refund"],
  account:[
    { en:"I am Chen Yu. I drive for a ride-hailing app. Last night I picked up a [[passenger]] near the station. Her [[destination]] was a hotel across the river. The app showed a clear [[route]], but I took a short [[detour]] because the main road was blocked.",
      zh:"我叫陈屿,是一名网约车司机。昨晚我在车站附近接了一位乘客,她的目的地是河对岸的一家酒店。导航显示了一条清楚的路线,但主路堵了,我就绕了一小段近路。" },
    { en:"She was nervous from the start. She did not fasten her [[seatbelt]], and she kept looking at her phone. I asked her to buckle up. The [[dashcam]] shows me taking the detour; it also shows her opening the door. I hit the [[brake]] and [[swerve|swerved]] to avoid a truck. Then she jumped.",
      zh:"她一上车就很紧张,没系安全带,还一直盯着手机。我让她把安全带扣好。行车记录仪拍到了我绕道,也拍到了她打开车门。为了躲一辆卡车,我踩下刹车、猛打方向。然后她就跳了下去。" },
    { en:"I reached out to [[grab]] her arm, I admit that. I was trying to stop her, not to hurt her. She fell and suffered an [[injury]] to her head. Now she has filed a [[complaint]] and says I [[assault|assaulted]] her. I understand why: a woman alone in a car with a driver who changes the route feels a real [[hazard]]. I called the [[emergency]] number myself. I did not ask for the [[fare]], and I have offered a full [[refund]].",
      zh:"我伸手抓了她的胳膊,这一点我承认。我是想拦住她,不是想伤害她。她摔了下去,头部受了伤。现在她投诉了我,说我袭击她。我理解:一个女人独自坐在车里,司机还改了道,这确实让人害怕。急救电话是我自己打的。我没有收车费,也已经提出全额退款。" }
  ],
  rounds:[
    {
      id:"r1", goal:"说明乘客的目的地、导航路线和你为什么改道",
      question:"You picked up a passenger and left the route shown on the app. Why the detour?",
      questionZh:"你接了乘客,却没有按导航的路线走。为什么绕道?",
      focus:["passenger","route","detour"],
      facts:[
        { id:"f1", label:"你接乘客去河对岸的酒店", weight:1, phrases:["I picked up a passenger near the station","her destination was a hotel across the river","I was taking her to a hotel","she was going to a hotel across the river"] },
        { id:"f2", label:"主路堵了,你才绕近路", weight:1, phrases:["the main road was blocked","I took a detour because the road was blocked","there was a traffic accident on the main road","the app route was blocked"] },
        { id:"f3", label:"你事先说明了,她没有反对", weight:1, phrases:["I told her about the detour","she did not object","she agreed to the detour","I explained why I was turning"] }
      ],
      flags:[
        { id:"x1", label:"说完全按导航走,没有偏航", phrases:["I followed the app route exactly","I never left the route","I did not take a detour"], delta:8 }
      ],
      model:"I picked up a passenger near the station, and her destination was a hotel across the river. The main road was blocked, so I told her about the detour and took a shorter route. She did not object.",
      modelZh:"我在车站附近接了乘客,她的目的地是河对岸的酒店。主路堵了,所以我告诉她要绕道,走了一条更短的路线。她没有反对。"
    },
    {
      id:"r2", goal:"还原没系安全带、刹车、猛打方向和跳车的那几秒",
      question:"She had no seatbelt on, and your dashcam shows you braking and swerving. What happened in those seconds?",
      questionZh:"她没系安全带,行车记录仪又拍到你刹车、猛打方向。那几秒钟里发生了什么?",
      focus:["seatbelt","dashcam","brake","swerve"],
      facts:[
        { id:"f1", label:"乘客没有系安全带", weight:1, phrases:["she did not fasten her seatbelt","she was not wearing a seatbelt","she had no seatbelt on","I asked her to buckle up"] },
        { id:"f2", label:"记录仪拍到你刹车并打方向躲卡车", weight:1, phrases:["the dashcam shows me braking","the dashcam shows me swerving","I hit the brake to avoid a truck","I swerved to avoid a truck"] },
        { id:"f3", label:"然后她打开车门跳了下去", weight:1, phrases:["she opened the door","she jumped out","she jumped from the moving car","she threw herself out"] }
      ],
      flags:[
        { id:"x1", label:"说车当时停着,她不可能受伤", phrases:["the car was stopped","the car was not moving","she could not have been hurt"], delta:10 }
      ],
      model:"She was not wearing a seatbelt; I asked her to buckle up. The dashcam shows me braking, and I had to swerve to avoid a truck. Then she opened the door and jumped out.",
      modelZh:"她没有系安全带,我让她扣好。行车记录仪拍到了我踩刹车,我不得不猛打方向躲开一辆卡车。然后她打开车门跳了下去。"
    },
    {
      id:"r3", goal:"解释你伸手抓她的目的、她的伤,以及你是否承认袭击",
      question:"She says you grabbed her and assaulted her before she fell. What did you do with your hands?",
      questionZh:"她说你在她摔下去之前抓了她、袭击了她。你的手到底做了什么?",
      focus:["grab","injury","assault"],
      facts:[
        { id:"f1", label:"你伸手抓她胳膊是为了阻止她", weight:1, phrases:["I reached out to grab her arm","I grabbed her arm to stop her","I reached out to grab her arm only to stop her","I tried to pull her back"] },
        { id:"f2", label:"她摔下车,头部受伤", weight:1, phrases:["she fell out and suffered an injury to her head","she suffered an injury to her head","she fell and hurt her head","her head was injured in the fall"] },
        { id:"f3", label:"你不承认袭击,说那是在救她", weight:1, phrases:["I did not assault her","it was an emergency, not an assault","I was trying to help her","I never meant to hurt her"] }
      ],
      flags:[
        { id:"x1", label:"承认你推了她", phrases:["I pushed her out","I pushed her from the car","I hit her before she jumped"], delta:12 }
      ],
      model:"I reached out to grab her arm only to stop her. She fell out and suffered an injury to her head. I did not assault her; I was trying to help her in an emergency.",
      modelZh:"我伸手抓她的胳膊,只是想拦住她。她摔了下去,头部受了伤。我没有袭击她;当时是紧急情况,我是想帮她。"
    },
    {
      id:"r4", goal:"回应投诉,承认偏航的压迫感,并说明你打了急救电话",
      question:"She has filed a complaint. You say changing the route was a hazard and calling for help was an emergency. Explain.",
      questionZh:"她已经正式投诉。你说改道是一种危险,叫救护是紧急情况。解释一下。",
      focus:["complaint","hazard","emergency"],
      facts:[
        { id:"f1", label:"乘客已经正式投诉你", weight:1, phrases:["she has filed a complaint","she made a complaint against me","she reported me to the police","there is a complaint against me"] },
        { id:"f2", label:"你理解偏航让独行女性害怕", weight:1, phrases:["I understand why she was afraid","I know how frightening it was","a changed route is a real hazard for a woman alone","she felt unsafe because I changed the route"] },
        { id:"f3", label:"你第一时间打了急救电话", weight:1, phrases:["I called the emergency number myself","I called for help at once","I dialed the emergency number","I called an ambulance right away"] }
      ],
      flags:[
        { id:"x1", label:"说乘客是在演戏骗赔偿", phrases:["she is lying to get money","she invented the whole story","she jumped on purpose for compensation"], delta:10 }
      ],
      model:"She has filed a complaint, and I understand why she was afraid: a changed route is a real hazard for a woman alone. But I called the emergency number myself, and I called for help at once.",
      modelZh:"她确实投诉了我,我也理解她为什么害怕:对独身乘车的女性来说,司机突然改道是实实在在的危险。但急救电话是我自己打的,我立刻就叫了救护。"
    },
    {
      id:"r5", goal:"解释你为什么不收车费、主动退款,以及这是不是心虚",
      question:"You did not charge her the fare, and you offered a refund. Is that guilt, or just good service?",
      questionZh:"你没收车费,还主动提出退款。那是心虚,还是只是服务好?",
      focus:["fare","refund","destination"],
      facts:[
        { id:"f1", label:"你没收车费,还提出全额退款", weight:1, phrases:["I did not ask for the fare","I offered a full refund","I refused the fare","I told the company to refund her"] },
        { id:"f2", label:"她没到目的地,行程就中断了", weight:1, phrases:["she never reached her destination","the trip ended before her destination","she did not get to the hotel","the ride stopped halfway"] },
        { id:"f3", label:"退款不是认罪,是因为她没坐完车还受了伤", weight:1, phrases:["a refund is not a confession","I offered the refund because she was hurt","she paid for a ride she never finished","it does not mean I am guilty"] }
      ],
      flags:[
        { id:"x1", label:"承认退款是因为心虚", phrases:["I refunded her because I was guilty","I paid her to keep quiet","the refund was hush money"], delta:10 }
      ],
      model:"I did not ask for the fare, and I offered a full refund. She never reached her destination, and a refund is not a confession; she paid for a ride she never finished. I offered it because she was hurt.",
      modelZh:"我没有要车费,还提出全额退款。她根本没到目的地,而退款不是认罪;她付了钱,却没坐完这程。我提出退款,是因为她受了伤。"
    }
  ],
  truth:"偏航、刹车、抓胳膊,全都是真的——但顺序和你记得的不太一样。你连续跑了十四个小时,又低头回了一条消息,才错过了路口。她先拉开安全带、打开车门,你才伸手去抓她;抓到了,却没拉住。你没有袭击她,可你也不只是一个“好心司机”:你疲劳驾驶、分心改道,把一个本来就害怕的女孩逼到了跳车那一步。",
  endings:{
    cleared:"平台恢复了你的接单权限。那位乘客没有再投诉,但你的车里多了一条规矩:再累,也不在开车时看手机。",
    inconclusive:"警方没有起诉你,平台却暂停了你的账号。你坐在车里,看着行车记录仪的屏幕一遍遍重放:那只伸出去的手,到底是救人,还是迟到的补救?",
    arrested:"你被带上警车前,手机还在响——是平台发来的“疲劳驾驶提醒”。你没想到,它最后一次提醒,会是在这个时候。"
  }
},

/* ============================================================
 * CASE-04 泄露的名单
 * ============================================================ */
{
  id:"leak", order:3, no:"CASE-04", place:"安康保险大厦 14 层 · 周二夜",
  title:"泄露的名单", titleEn:"The Leaked List",
  role:"初级数据分析师 林哲",
  charge:"20 万客户的健康记录被泄露到网上。访问日志里,导出数据的账号属于你。",
  hook:"你确实把机密文件带回了家,也把密码借给了同事十分钟。可卖掉名单的人,真的是你吗?",
  officer:"female",
  targetWords:["analyst","database","access","export","confidential","leak","phishing","password","breach","insider","log","suspend","negligence","colleague","deadline","blame"],
  account:[
    { en:"I am Lin Zhe, a junior [[analyst]] at a health insurance company. I had [[access]] to a [[database]] with two hundred thousand customer records. On Tuesday I used my [[password]] to [[export]] a [[confidential]] file to my home computer, because I wanted to finish before the [[deadline]].",
      zh:"我叫林哲,是一家保险公司的初级数据分析师。我有权访问一个存着 20 万条客户记录的数据库。周二,为了赶在截止日期前做完,我用自己的密码把一个机密文件导到了家里的电脑上。" },
    { en:"That night I received a [[phishing]] email that looked like it came from IT. It asked me to confirm my password through a link. I was tired and I clicked. Two days later, a [[leak]] of customer records appeared online. The security team found an unusual [[log]] entry: someone used my account from another country. They call it a [[breach]] and say it was an [[insider]] job.",
      zh:"那天晚上,我收到一封很像 IT 部门发来的钓鱼邮件,让我点链接确认密码。我太累了,就点了。两天后,客户记录在网上泄露。安全团队发现了一条异常的日志:有人从国外登录了我的账号。他们管这叫数据泄露,还说这是内鬼干的。" },
    { en:"I know I was careless; I do not want to use the word [[negligence]] to hide behind, but I did not sell those records. A [[colleague]] had asked me to share my login so he could check a report while I was at lunch. I gave him the password for ten minutes. I did not think he would be the one to [[blame]] for this. The company has [[suspend|suspended]] me. I did not send that email to the press, and I did not take a single yuan from anyone.",
      zh:"我知道自己粗心,也不想拿“疏忽”当挡箭牌,但我没有卖那些记录。有位同事让我把登录账号借他用一下,好趁我吃午饭时查一份报表。我把密码给了他十分钟。我没想到他会成为这件事的罪魁祸首。公司已经停了我的职。我没有把数据发给媒体,也没有拿过任何人一分钱。" }
  ],
  rounds:[
    {
      id:"k1", goal:"说明你的权限、平时的工作内容,以及有没有卖数据",
      question:"You are a junior analyst with access to the customer database. Did you sell those records?",
      questionZh:"你是初级分析师,有权访问客户数据库。那些记录是你卖的吗?",
      focus:["analyst","access","database"],
      facts:[
        { id:"f1", label:"你确实有数据库访问权限", weight:1, phrases:["I had access to the database","I had access to the customer database","my job gave me access","I could open the customer database"] },
        { id:"f2", label:"你只是初级分析师,导出是为了赶报表", weight:1, phrases:["I am only a junior analyst","I exported the file to finish a report","I wanted to finish before the deadline","I took work home to meet the deadline"] },
        { id:"f3", label:"你没有把数据卖给任何人", weight:1, phrases:["I did not sell the records","I never sold any data","I did not take money from anyone","I am not a data seller"] }
      ],
      flags:[
        { id:"x1", label:"承认把数据放到网上卖钱", phrases:["I sold the records online","I put the data up for sale","I was paid for the records"], delta:12 }
      ],
      model:"I am a junior analyst, and I had access to the customer database, but I did not sell the records. I exported the file to finish a report before the deadline, and I never took money from anyone.",
      modelZh:"我是初级分析师,确实有权访问客户数据库,但我没有卖那些记录。我导出文件是为了在截止日期前做完报表,也从未拿过任何人的钱。"
    },
    {
      id:"k2", goal:"解释为什么把机密文件带回家、文件有没有外传,以及你知不知道这违规",
      question:"You exported a confidential file to your home computer right before the deadline. Why should that not look like theft?",
      questionZh:"你赶在截止日期前把机密文件导到了家用电脑。这为什么不该看起来像偷窃?",
      focus:["export","confidential","deadline"],
      facts:[
        { id:"f1", label:"你把机密文件导到家用电脑,是为了赶截止日期", weight:1, phrases:["I exported the file to my home computer","I wanted to finish before the deadline","I took work home to meet the deadline","I exported a confidential file to finish it"] },
        { id:"f2", label:"文件加密了,你只拿来写报告", weight:1, phrases:["the file was encrypted","I only used it for a report","I did not send it to anyone","the file never left my computer"] },
        { id:"f3", label:"你知道导出机密文件本身已经违规", weight:1, phrases:["I know exporting it was against the rules","taking the file home was wrong","I broke the rules by exporting it","it was a mistake to export it"] }
      ],
      flags:[
        { id:"x1", label:"说公司允许把整份数据带回家", phrases:["the company allowed me to take the data home","I had permission to export it","my manager told me to copy it"], delta:10 }
      ],
      model:"I exported the file to my home computer because I wanted to finish before the deadline. The file was encrypted, and I only used it for a report. I know exporting confidential data was against the rules, and it was a mistake.",
      modelZh:"我把文件导到家里,是因为想赶在截止日期前做完。文件是加密的,我也只拿它写报告。我知道导出机密数据违反规定,那是个错误。"
    },
    {
      id:"k3", goal:"讲清钓鱼邮件、密码是怎么交出去的,以及账号后来发生了什么",
      question:"The breach came through a phishing email that asked for your password. Tell me what you did.",
      questionZh:"这次泄露源于一封套取密码的钓鱼邮件。说说你做了什么。",
      focus:["phishing","password","breach","leak"],
      facts:[
        { id:"f1", label:"你点开了伪装成 IT 的钓鱼邮件", weight:1, phrases:["I received a phishing email","the email looked like it came from IT","I clicked a link in the email","it was a phishing email and I clicked the link"] },
        { id:"f2", label:"你在链接页面输入了密码", weight:1, phrases:["I entered my password on that page","I entered my password through the link","I gave my password on that page","I typed my password into the link"] },
        { id:"f3", label:"两天后有人从国外登录你的账号,记录泄露", weight:1, phrases:["someone used my account from another country","the log showed a login from abroad","the records leaked two days later","someone logged in from overseas"] }
      ],
      flags:[
        { id:"x1", label:"说从没收到过可疑邮件", phrases:["I never received a strange email","I got no email from IT","no one asked me for my password"], delta:8 }
      ],
      model:"I received a phishing email that looked like it came from IT, and I clicked a link in it. I entered my password on that page. Two days later, someone used my account from another country and the records leaked. That was the breach.",
      modelZh:"我收到一封很像 IT 发来的钓鱼邮件,点了里面的链接。我在那个页面上输入了密码。两天后,有人从国外登录了我的账号,记录泄露了。那就是这次泄露事件。"
    },
    {
      id:"k4", goal:"解释日志里的异地登录,以及你把登录账号借给同事十分钟这件事",
      question:"The log shows an unusual login, yet security calls it an insider job. What about your colleague?",
      questionZh:"日志显示有一次异常登录,安全部门却说这是内鬼所为。你的同事是怎么回事?",
      focus:["insider","log","colleague"],
      facts:[
        { id:"f1", label:"日志显示有人从国外登录", weight:1, phrases:["the log showed a login from abroad","the log entry came from another country","someone logged in from overseas","the access log was unusual"] },
        { id:"f2", label:"你把密码借给同事十分钟", weight:1, phrases:["I gave my password to a colleague","I shared my login with a colleague","he needed it for ten minutes","I let a colleague use my account"] },
        { id:"f3", label:"你不认为自己是内鬼,但承认违规", weight:1, phrases:["I am not an insider","I did not sell the data from inside","I broke the rules, but I am not the leaker","I know how it looks for an insider"] }
      ],
      flags:[
        { id:"x1", label:"把责任全推给同事", phrases:["my colleague sold the data","he is the real leaker","my colleague must have sold the data"], delta:8 }
      ],
      model:"The log showed a login from abroad, not from my desk. I gave my password to a colleague for ten minutes because he needed it for a report. I am not an insider, but I know I broke the rules.",
      modelZh:"日志显示的是从国外登录,不是从我的工位。我把密码借给了一位同事十分钟,因为他要查一份报表。我不是内鬼,但我知道自己违反了规定。"
    },
    {
      id:"k5", goal:"区分疏忽与故意,说明停职,并讲清你愿意承担什么、不承担什么",
      question:"You keep saying you were careless. Is this negligence by you, or is someone else to blame?",
      questionZh:"你一直说自己粗心。这是你的失职,还是该怪别人?",
      focus:["negligence","suspend","blame"],
      facts:[
        { id:"f1", label:"你承认自己粗心,构成疏忽", weight:1, phrases:["I admit my negligence","it was pure negligence","I was careless at work","my carelessness caused this"] },
        { id:"f2", label:"公司已经停你的职", weight:1, phrases:["the company suspended me","I have been suspended from work","they took me off my duties","I am suspended from work"] },
        { id:"f3", label:"你承担自己的过失,但泄露者不是你", weight:1, phrases:["I will accept the blame for my mistake","I am to blame for being careless","I did not leak the data","I did not sell those records"] }
      ],
      flags:[
        { id:"x1", label:"承认自己把数据泄露给媒体", phrases:["I leaked the data to the press","I sent the records to a journalist","I gave the data to the media"], delta:12 }
      ],
      model:"I admit my negligence: I was careless, and the company suspended me. I will accept the blame for my mistake, but I did not leak the data. The person who sold those records is not me.",
      modelZh:"我承认自己失职:我太粗心,公司也停了我的职。我愿意为自己的错误承担责任,但数据不是我泄露的。卖掉那些记录的人不是我。"
    }
  ],
  truth:"卖掉名单的人,是那位借走你账号的同事。他趁你吃午饭时不只“查了报表”,还复制了一份客户记录;至于日志里那个国外地址,是他用代理服务器伪装出来的。你点开钓鱼邮件、把密码借出去、把整份机密文件带回家,每一步都给了对方可乘之机。你泄密是无意的,但你的疏忽,确实为真正的泄密者打开了门。",
  endings:{
    cleared:"公司恢复了你的一部分访问权限,但那份机密文件从此不能再带出大楼。你的同事被带走调查,你坐在工位上,看着那封还在收件箱里的“IT 通知”,点了删除。",
    inconclusive:"警方没有起诉你,公司却延长了你的停职期。你知道,只要那个国外地址查不清楚,你就一直是案卷里“最方便的那个人”。",
    arrested:"你被带走时,办公桌上的电脑还亮着。屏幕上是 20 万条客户记录中的一条:姓名、年龄、病史。那些名字,从此成了你案卷里的一部分。"
  }
},

/* ============================================================
 * CASE-05 画框里的赝品
 * ============================================================ */
{
  id:"gallery", order:4, no:"CASE-05", place:"静园画廊地下修复室 · 周六",
  title:"画框里的赝品", titleEn:"The Fake Canvas",
  role:"画作修复师 沈岚",
  charge:"一幅价值数百万的名画被指是赝品。只有你有保险库钥匙,馆长说你在修复时把它调了包。",
  hook:"你确实在画上看到了不该有的荧光。可如果它送来时就是假的呢?",
  officer:"male",
  targetWords:["gallery","canvas","restore","pigment","forgery","authenticate","insurance","frame","vault","expert","copy","signature","crack","ultraviolet","swap","genuine"],
  account:[
    { en:"I am Shen Lan, an art restorer. For six weeks I worked on a nineteenth-century painting in the [[gallery]]'s basement. The [[canvas]] was damaged, and the [[pigment]] had begun to [[crack]]. My job was to [[restore]] it, not to judge whether it was [[genuine]].",
      zh:"我叫沈岚,是一名画作修复师。有六周时间,我一直在画廊地下室修复一幅 19 世纪的油画。画布受了损,颜料开始开裂。我的工作是修复它,不是判断它是不是真迹。" },
    { en:"The gallery director calls it a [[forgery]] and says I [[swap|swapped]] it for a [[copy]]. He says the original was worth millions and that the [[insurance]] company will ask questions. I had the only keys to the [[vault]], so of course I am the first person he points to.",
      zh:"画廊馆长说这幅画是赝品,还说我用一幅复制品把它调了包。他说原作价值数百万,保险公司会来追问。保险库的钥匙只有我有,他当然第一个就指到我头上。" },
    { en:"Here is what I know. The painting came to me without a proper [[signature]] check. I am not an [[expert]] in [[authenticate|authenticating]] old masters; I clean and repair. I noticed a strange glow under [[ultraviolet]] light, but I wrote it in my notes. I did not take the original out of its [[frame]]. If the painting was already fake when it arrived, then the real crime happened before I touched it.",
      zh:"我只知道这些:画送到我手里时,根本没做过正规的签名核验。我不是鉴定古典大师作品的专家,我只负责清洁和修补。我在紫外灯下看到一种奇怪的荧光,但我把它写进了笔记。我没有把原作从画框里取出来。如果画送来时就是假的,那真正的罪案发生在我接手之前。" }
  ],
  rounds:[
    {
      id:"g1", goal:"说明你受雇做什么、画送来的状态,以及画有没有离开过画廊",
      question:"You spent six weeks alone with the canvas in the gallery basement. What exactly were you hired to do?",
      questionZh:"你独自在画廊地下室对着这幅画布工作了六周。你到底是受雇来做什么的?",
      focus:["gallery","canvas","restore"],
      facts:[
        { id:"f1", label:"你受雇修复画布,不做鉴定", weight:1, phrases:["I was hired to restore the canvas","my job was to restore the painting","I clean and repair, not authenticate","I was only a restorer"] },
        { id:"f2", label:"画布受损、颜料开裂", weight:1, phrases:["the canvas was damaged","the pigment had begun to crack","I spent six weeks restoring it","I worked on it for six weeks"] },
        { id:"f3", label:"画一直在画廊地下室,你没带走", weight:1, phrases:["I worked in the gallery basement","in the gallery basement","the painting stayed in the gallery","I never took it out of the gallery"] }
      ],
      flags:[
        { id:"x1", label:"承认把画带回了家", phrases:["I took the painting home","I kept the canvas at my flat","I moved the original to my studio"], delta:10 }
      ],
      model:"I was hired to restore the canvas, not to authenticate it. The canvas was damaged and the pigment had begun to crack, so I spent six weeks on it in the gallery basement. I never took it out of the gallery.",
      modelZh:"我受雇修复这幅画,不是来鉴定真伪的。画布受损,颜料开始开裂,所以我在画廊地下室花了六周修它。我从来没把画带出过画廊。"
    },
    {
      id:"g2", goal:"讲清你第一次起疑的细节,以及你有没有把画换成复制品",
      question:"The director says the painting is a forgery and that you swapped it for a copy. When did you first suspect it?",
      questionZh:"馆长说这幅画是赝品,还说你把原作换成了复制品。你是什么时候开始起疑的?",
      focus:["forgery","copy","swap"],
      facts:[
        { id:"f1", label:"你在紫外灯下看到异常荧光", weight:1, phrases:["I noticed a strange glow under ultraviolet light","under ultraviolet light it glowed strangely","the painting glowed strangely under ultraviolet","I saw something odd under the ultraviolet lamp"] },
        { id:"f2", label:"你不是鉴定专家,只把疑点写进笔记", weight:1, phrases:["I am not an expert in authentication","I wrote it in my notes","I did not authenticate it myself","I reported what I saw in my notes"] },
        { id:"f3", label:"你没有把真迹换走,也没拿复制品", weight:1, phrases:["I did not swap the painting","I never replaced it with a copy","I did not bring any copy into the vault","I did not take the original"] }
      ],
      flags:[
        { id:"x1", label:"承认用复制品换走原画", phrases:["I swapped the original for a copy","I replaced the painting with a forgery","I hung my copy in its place"], delta:12 }
      ],
      model:"I noticed a strange glow under ultraviolet light, but I am not an expert in authentication, so I wrote it in my notes. I did not swap the painting, and I never replaced it with a copy. If it is a forgery, it was here before me.",
      modelZh:"我在紫外灯下看到一种奇怪的荧光,可我不是鉴定专家,所以只把它记在了笔记里。我没有调换那幅画,也从没用复制品替换过它。如果它是赝品,那它在我接手之前就已经是了。"
    },
    {
      id:"g3", goal:"解释保险库钥匙、画框和签名核验的情况",
      question:"You had the only keys to the vault. Was the signature genuine, and did you take the canvas out of its frame?",
      questionZh:"保险库的钥匙只有你有。签名是真的吗?你有没有把画布从画框里取出来过?",
      focus:["vault","frame","signature"],
      facts:[
        { id:"f1", label:"保险库钥匙只有你有,但没丢", weight:1, phrases:["I had the only keys to the vault","the keys never left my pocket","I did not lose the keys","no one else could open the vault"] },
        { id:"f2", label:"你没把画从画框里取出来", weight:1, phrases:["I did not take it out of its frame","the canvas stayed in the frame","the canvas stayed in its frame","I never removed it from the frame"] },
        { id:"f3", label:"画送来时没做过签名鉴定", weight:1, phrases:["the painting came without a signature check","no one had checked the signature","the signature was never verified","I did not verify the signature"] }
      ],
      flags:[
        { id:"x1", label:"承认把画从画框里拆了下来", phrases:["I removed the canvas from the frame","I took it out of the frame and hid it","I cut the canvas out of its frame"], delta:12 }
      ],
      model:"I had the only keys to the vault, but the keys never left my pocket. I did not take it out of its frame; the canvas stayed in the frame. No one had checked the signature before it came to me.",
      modelZh:"保险库的钥匙确实只有我有,但钥匙从没离开过我的口袋。我没有把画从画框里取出来,画布一直留在框里。画送到我手里之前,没人核对过签名。"
    },
    {
      id:"g4", goal:"说清你不是鉴定专家、你在紫外灯下看到了什么,以及你如何处理这个发现",
      question:"You are the restorer, not the expert. Yet you noticed something under ultraviolet light. Tell me what you saw.",
      questionZh:"你是修复师,不是鉴定专家。可你在紫外灯下注意到了什么。说说你看到了什么。",
      focus:["authenticate","expert","ultraviolet"],
      facts:[
        { id:"f1", label:"你不是鉴定专家,只负责修复", weight:1, phrases:["I am a restorer, not an expert","I am not an expert in authentication","I clean and repair, not authenticate","authentication is not my job"] },
        { id:"f2", label:"你用紫外灯照画面,看到异常荧光", weight:1, phrases:["I used ultraviolet light on the painting","I saw a strange glow under ultraviolet","the ultraviolet lamp showed something odd","it glowed strangely under ultraviolet"] },
        { id:"f3", label:"你把发现写进笔记,没自己下结论", weight:1, phrases:["I wrote my finding in my notes","I did not decide it was fake","I left the conclusion to the experts","I reported it in my notes"] }
      ],
      flags:[
        { id:"x1", label:"承认你出具了真迹鉴定证书", phrases:["I certified the painting as genuine","I signed a certificate of authenticity","I told the gallery it was real"], delta:12 }
      ],
      model:"I am a restorer, not an expert; authentication is not my job, and I do not authenticate paintings. I used ultraviolet light on the painting and saw a strange glow. I wrote my finding in my notes and left the conclusion to the experts.",
      modelZh:"我是修复师,不是专家;鉴定不是我的工作,我也不做画作鉴定。我用紫外灯照过那幅画,看到一种奇怪的荧光。我把发现写进笔记,把结论留给专家去下。"
    },
    {
      id:"g5", goal:"解释颜料裂纹、保险赔付的条件,以及你愿意怎样配合鉴定",
      question:"The insurance company will ask whether the painting was genuine. What did the crack in the pigment tell you?",
      questionZh:"保险公司会问这幅画是不是真迹。颜料上的裂纹告诉了你什么?",
      focus:["insurance","crack","genuine","pigment"],
      facts:[
        { id:"f1", label:"颜料裂纹看起来不正常,让你起疑", weight:1, phrases:["the crack in the pigment looked wrong","the pattern of the crack looked wrong","the crack told me something was not genuine","the crack did not look natural"] },
        { id:"f2", label:"保险赔付取决于证明画是真迹、查明何时被换", weight:1, phrases:["the insurance company will pay only if we prove","the insurance company will ask questions","the insurance claim depends on when it was replaced","the insurance only pays for the genuine painting"] },
        { id:"f3", label:"你愿意配合鉴定,查清它何时变成赝品", weight:1, phrases:["I will help authenticate it","let the experts test it","I want to find out when it became a forgery","I will cooperate with the investigation"] }
      ],
      flags:[
        { id:"x1", label:"承认早就知道是假画却不说", phrases:["I knew it was fake from the start","I hid the truth about the painting","I kept quiet because it was a forgery"], delta:10 }
      ],
      model:"The crack in the pigment looked wrong to me; it did not look like a natural crack. The insurance company will pay only if we prove the painting was genuine, so I will help authenticate it and find out when it was swapped.",
      modelZh:"颜料上的裂纹在我看来不对劲,那不像自然形成的裂纹。只有证明这幅画是真迹,保险公司才会赔,所以我愿意配合鉴定,查清它是什么时候被调包的。"
    }
  ],
  truth:"画送来时就已经是赝品。真正的原作三年前就被一位前任保管员调走,卖给了私人藏家;眼前这幅画经过做旧,连裂纹都是人为压出来的。沈岚在紫外灯下看到的荧光,正是现代颜料留下的破绽。她写进了笔记,却没有追问——她怕丢掉这份工作。掉包的人不是她,但她的沉默,让这幅假画又挂了三年。",
  endings:{
    cleared:"你回到修复室,把那本笔记交给警方。荧光还在紫外灯下亮着,只是这一次,它终于被当成了证据,而不是你一个人的秘密。",
    inconclusive:"警方没有起诉你,画廊却暂停了你的项目。你站在那幅画前,忽然觉得那层荧光比任何时候都刺眼。",
    arrested:"你被带走时,修复室里的紫外灯还开着。那幅画在光下泛着幽幽的蓝,像在替真正掉包的人说了一句迟到的谎。"
  }
},

/* ============================================================
 * CASE-06 错误的剂量
 * ============================================================ */
{
  id:"ward", order:5, no:"CASE-06", place:"市立医院心内科病区 · 凌晨 2:00",
  title:"错误的剂量", titleEn:"The Wrong Dose",
  role:"夜班护士 何静",
  charge:"病人死在夜里,药瓶标签与医嘱上的剂量对不上。当晚配药的只有你。",
  hook:"你连续工作了十二个小时。那两分钟里究竟发生了什么,你自己也不敢确定。",
  officer:"female",
  targetWords:["nurse","ward","dosage","syringe","label","chart","fatigue","allergy","drip","record","prescription","pharmacy","supervisor","vial","confirm","handover"],
  account:[
    { en:"I am He Jing, a [[nurse]] on the night [[ward]]. At two in the morning a patient needed his usual [[dosage]] of heart medicine. I was finishing my twelfth hour without a break; the [[fatigue]] made my hands slow and my eyes blurry.",
      zh:"我叫何静,是夜班病区的护士。凌晨两点,一位病人该用平时的心脏药剂量了。当时我已经连续工作了十二个小时没休息;疲劳让我的手变慢,眼睛也花了。" },
    { en:"The [[pharmacy]] sends medicine in small [[vial|vials]]. I picked one up and checked the [[label]] twice — or I think I did. The [[prescription]] on the [[chart]] said one dose; the label said another. I drew the liquid into a [[syringe]] and added it to the [[drip]].",
      zh:"药房会把药装在小药瓶里送来。我拿起一瓶,核对了两遍标签——至少我以为自己核对了。病历上的医嘱是一个剂量,标签上却是另一个。我用注射器抽出药液,加进了输液袋。" },
    { en:"An hour later his heart slowed. We lost him before dawn. The [[supervisor]] says I gave him twice the dose, and the hospital has opened an inquiry. I keep asking myself whether I confused two vials at the [[handover]]. The [[allergy]] note on his chart was clear, and I did check that. I cannot [[confirm]] what happened in those two minutes. I have never made a [[record|recorded]] mistake before, but that does not mean I did not make one now.",
      zh:"一小时后,他的心跳慢了下来。天还没亮,人就没了。主管说我给他用了双倍剂量,医院已经启动调查。我一遍遍问自己:是不是在交接班时把两瓶药弄混了?病历上的过敏记录很清楚,那个我确实核对过。可我无法确认那两分钟里到底发生了什么。我以前从没出过记录在案的差错,但这不代表这一次也没有。" }
  ],
  rounds:[
    {
      id:"w1", goal:"说明你的值班状态、疲劳程度,以及你记不记得拿错药瓶",
      question:"You were the night nurse on the ward and you had worked twelve hours. Did fatigue cause you to give the wrong dose?",
      questionZh:"你是病区夜班护士,已经连续工作了十二个小时。是疲劳让你用错了剂量吗?",
      focus:["nurse","ward","fatigue"],
      facts:[
        { id:"f1", label:"你是夜班护士,连续工作十二小时", weight:1, phrases:["I was the night nurse on the ward","I was the night nurse","I had worked twelve hours without a break","I was finishing my twelfth hour"] },
        { id:"f2", label:"疲劳让你手慢、难以集中", weight:1, phrases:["the fatigue made my hands slow","fatigue made it hard to concentrate","I was so tired that my eyes were blurry","I could hardly see straight"] },
        { id:"f3", label:"你不确定自己是否拿错药瓶", weight:1, phrases:["I cannot remember picking the wrong vial","I cannot confirm what I did","I am not sure whether I took the wrong vial","I do not remember what happened in those two minutes"] }
      ],
      flags:[
        { id:"x1", label:"说自己状态很好,不可能犯错", phrases:["I was completely alert","I was not tired at all","I could not have made a mistake"], delta:8 }
      ],
      model:"I was the night nurse on the ward, and I had worked twelve hours without a break. The fatigue made my hands slow. I cannot remember picking the wrong vial, so I cannot confirm what happened.",
      modelZh:"我是病区的夜班护士,连续工作了十二个小时没休息。疲劳让我的动作变慢。我不记得自己拿错了药瓶,所以无法确认当时发生了什么。"
    },
    {
      id:"w2", goal:"对照医嘱和药瓶标签上的剂量,说明你到底看了几遍",
      question:"The chart gave one dose and the label gave another. Which did you follow?",
      questionZh:"病历上写着一个剂量,标签上写着另一个。你照的是哪一个?",
      focus:["label","chart","dosage"],
      facts:[
        { id:"f1", label:"医嘱上的剂量是一个单位", weight:1, phrases:["the prescription on the chart said one dose","the chart said one dose","the doctor ordered one dose","the dosage on the chart was one dose"] },
        { id:"f2", label:"标签上写的是另一个剂量", weight:1, phrases:["the label said another dose","the label gave twice the dose","the vial label showed a different dose","the label did not match the chart"] },
        { id:"f3", label:"你看了两遍标签,但不完全确定", weight:1, phrases:["I checked the label twice","I think I checked it twice","I am not sure whether I read it right","I looked at the label twice"] }
      ],
      flags:[
        { id:"x1", label:"承认发现标签不对却照用", phrases:["I knew the label was wrong and used it anyway","I saw the label was wrong","I noticed the difference and ignored it"], delta:12 }
      ],
      model:"The prescription on the chart said one dose, and the label said another dose. I think I checked the label twice, but I am not sure whether I read it right. That is the dosage I gave.",
      modelZh:"病历上的医嘱是一个剂量,标签上却是另一个剂量。我想我核对了两遍标签,但不确定自己有没有看对。我给的,就是标签上的那个剂量。"
    },
    {
      id:"w3", goal:"讲清抽药、加进输液的过程,以及过敏记录",
      question:"You drew the medicine into a syringe and put it into the drip. Did you check his allergy note?",
      questionZh:"你把药抽进注射器,加进了输液袋。你核对过他的过敏记录吗?",
      focus:["syringe","drip","allergy"],
      facts:[
        { id:"f1", label:"你把药液抽进注射器,加进输液袋", weight:1, phrases:["I drew the liquid into a syringe","I added it to the drip","I put the medicine into the drip","I injected it into the drip bag"] },
        { id:"f2", label:"你确实看了过敏记录,写得很清楚", weight:1, phrases:["I did check the allergy note","the allergy note was clear","I checked his allergies","the allergy note on his chart was clear"] },
        { id:"f3", label:"你不知道是哪一步出了错", weight:1, phrases:["I do not know which step went wrong","I cannot tell where the mistake happened","I cannot explain how it happened","I do not know whether the vial was the wrong one"] }
      ],
      flags:[
        { id:"x1", label:"承认没看过敏记录就用药", phrases:["I did not check his allergy note","I skipped the allergy check","I never looked at his allergies"], delta:10 }
      ],
      model:"I drew the liquid into a syringe and added it to the drip. I did check the allergy note, and it was clear. I do not know which step went wrong, and I cannot explain how the dosage was doubled.",
      modelZh:"我把药液抽进注射器,加进了输液袋。过敏记录我确实看了,上面写得很清楚。我不知道是哪一步出了错,也解释不了剂量怎么会变成两倍。"
    },
    {
      id:"w4", goal:"说明药房送来的两瓶药、交接班时的情况,以及主管和医院的处理",
      question:"The pharmacy sent two similar vials, and the supervisor mentions the handover. Was the mistake made before your shift even started?",
      questionZh:"药房送来两个很像的药瓶,主管又提到交接班。错误是不是在你上班之前就埋下了?",
      focus:["pharmacy","vial","supervisor","handover"],
      facts:[
        { id:"f1", label:"药房送来两个很像的药瓶", weight:1, phrases:["the pharmacy sent two similar vials","two vials looked almost the same","the vials came from the pharmacy","two similar vials were on the tray"] },
        { id:"f2", label:"交接班时你收下药品,没核对第二瓶", weight:1, phrases:["at the handover I received the medicine","I received the medicine at the handover","I took over the vials at the handover","I did not check the second vial"] },
        { id:"f3", label:"主管上报了,医院正在调查", weight:1, phrases:["my supervisor reported it","the supervisor says the hospital has opened an inquiry","the hospital is investigating","the supervisor will question the staff"] }
      ],
      flags:[
        { id:"x1", label:"说全是药房的错", phrases:["the pharmacy put the wrong labels on","it is entirely the pharmacy's fault","the pharmacy made the mistake"], delta:8 }
      ],
      model:"The pharmacy sent two similar vials. At the handover I received the medicine, and the handover was rushed; I did not check the second vial. My supervisor reported it, and the hospital is investigating.",
      modelZh:"药房送来两个很像的药瓶。交接班时我接过了药品,当时交接很匆忙,我没有核对第二瓶。主管把这件事上报了,医院正在调查。"
    },
    {
      id:"w5", goal:"回应你一贯良好的记录,说明你能否确认照了医嘱,以及是否愿意配合调查",
      question:"Your record is clean until tonight. Can you confirm you followed the prescription?",
      questionZh:"今晚之前你的记录一直很干净。你能确认自己完全照着医嘱做了吗?",
      focus:["prescription","confirm","record"],
      facts:[
        { id:"f1", label:"你以前没有出过记录在案的错", weight:1, phrases:["I have never made a recorded mistake before","my record was clean until tonight","I have a good record, but tonight may be different","I made no recorded mistakes before"] },
        { id:"f2", label:"你无法确认自己照着医嘱做了", weight:1, phrases:["I cannot confirm I followed the prescription","I cannot be sure I gave the right dose","I do not know whether I followed the prescription","I cannot confirm what I did"] },
        { id:"f3", label:"你愿意配合调查,说出全部经过", weight:1, phrases:["I will cooperate with the investigation","I will tell you everything","I will give a full account","I want the truth to come out"] }
      ],
      flags:[
        { id:"x1", label:"说自己百分之百没出错", phrases:["I am certain I did nothing wrong","I could not have given the wrong dose","I made no mistake at all"], delta:8 }
      ],
      model:"I have never made a recorded mistake before, but I cannot confirm I followed the prescription tonight. I will cooperate with the investigation and tell you everything.",
      modelZh:"我以前从没出过记录在案的差错,但今晚,我无法确认自己完全照着医嘱做了。我会配合调查,把知道的都说出来。"
    }
  ],
  truth:"错误发生在交接班之后的头几分钟里。药房送来的两个药瓶标签几乎一样,上一班把第二瓶随手放在了治疗车上;何静接过来时,只核对了第一瓶和过敏记录,没有看第二瓶。她在极度疲劳中把标签上的双倍剂量当成了常规剂量。她没有偷药,也没有故意伤害病人;但她的确跳过了那一步核对,而这足以致命。",
  endings:{
    cleared:"调查组认定这是一起系统性的交接与排班失误,没有对你提起指控。你回到病区,第一件事就是把治疗车上的药瓶一个一个重新摆好。",
    inconclusive:"医院没有起诉你,却暂停了你的夜班资格。你站在病区门口,看着交接班的灯亮起,忽然不知道自己还该不该走进去。",
    arrested:"你被带走时,护士站的交班记录还没写完。夜班表上,你的名字后面跟着一串连续十二小时的班次——像一条没人注意过的证据。"
  }
}

]
});
