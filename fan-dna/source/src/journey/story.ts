import {artists, personalities, regions, tagNames, type Code, type Tag, type Region} from "../data";
export const TOTAL=32;
export const axes=["现场体验","音乐探索","情感共鸣","创意表达","同频社交","生活平衡"];
export const seasons=["春","夏","秋","冬"];
export const cityNames=["武汉","成都","广州","上海","北京","杭州","南京","长沙"];
export const stages=["高中生","大学生","初入职场"];
export const periods=[2015,2017,2019,2021,2023];
export type Setup={city:string;stage:string;year:number;market:Region|"随机"};
export type Run={seed:number;setup:Setup;choices:number[]};
export type Archive={run:Run;endedAt:number};
export type Journal={run:Run|null;archives:Archive[]};
export const emptyJournal:Journal={run:null,archives:[]};
type Choice={label:string;cost:number;hours:number;code:Code;tags:Tag[];result:string;mark?:string;item?:string};
type Scene={title:string;place:string;body:string;choices:Choice[]};
const c=(label:string,cost:number,hours:number,code:Code,tags:Tag[],result:string,mark?:string,item?:string):Choice=>({label,cost,hours,code,tags,result,mark,item});
const e=(title:string,place:string,body:string,choices:Choice[]):Scene=>({title,place,body,choices});
export const defaultSetup:Setup={city:"随机",stage:"随机",year:0,market:"随机"};
const fantasy:Record<Region,string[]>={"韩娱":["Lunar Finch","MALLOW DAY","April Signal"],"华语":["纸月电台","橘色频率","白昼航线"],"日娱":["Sora Letter","MINT FRAME","夏夜标本"],"泰娱":["Citrus Road","Little Tide","Mango Letter"],"欧美":["Sunday Finch","Velvet Ferry","Paper Echo"]};
const friends=["小榆","阿宁","小禾","鹿鹿","林遥","小葵","阿澄","桃子"];
const starting=["一副有点接触不良的耳机","一本贴满贴纸的便签本","一部存储快满的旧手机","一只攒了很久的钱包","一台总要找充电器的旧电脑"];
function draw(seed:number,n:number){let x=(seed+Math.imul(n+1,2654435761))|0;x=Math.imul(x^(x>>>16),0x45d9f3b);x=Math.imul(x^(x>>>16),0x45d9f3b);return ((x^(x>>>16))>>>0)/4294967296}
const pick=<T,>(xs:T[],seed:number,n:number)=>xs[Math.floor(draw(seed,n)*xs.length)];
export function identity(run:Run){const {seed,setup}=run;const market=setup.market==="随机"?pick(regions,seed,1):setup.market;const stage=setup.stage==="随机"?pick(stages,seed,2):setup.stage;return {city:setup.city==="随机"?pick(cityNames,seed,3):setup.city,market,stage,year:setup.year||pick(periods,seed,4),artist:pick(fantasy[market],seed,5),friend:pick(friends,seed,6),object:pick(starting,seed,7),budget:stage==="高中生"?90:stage==="大学生"?150:230,allowance:stage==="高中生"?40:stage==="大学生"?60:85}}
const scenes:Scene[]=[
e("那段没舍得划走的视频","家里的窗边，22:16","外面已经暗下来，你刚结束一天{life}。屏幕上是一个没听过的名字——{artist}。短片里舞台灯从蓝色突然变成暖橘，评论区有人贴了歌曲名，也有人转发了幕后花絮。你手边放着{object}，本来只打算休息十分钟。",[
 c("耳机调大一点，把完整舞台找出来",0,2,"LIVE",["dance","live"],"你把一段副歌重播了五次，连舞台转场都记住了。那天晚上，你收藏了第一个完整舞台。","firststage","第一段舞台收藏"),
 c("先找歌名，把喜欢的声音加入歌单",0,1,"CHILL",["vocal","rnb"],"你并没有立刻了解所有成员，却在第二天通勤时又点开了那首歌。","playlist","第一首循环曲"),
 c("保存画面，研究妆造和故事设定",0,2,"MUSE",["art","fashion"],"相册多出三张截图，第一份灵感文件夹有了名字。","creative","灵感截图"),
 c("转给{friend}，问有没有听过",0,1,"RADAR",["fun","story"],"对方发来一句：‘这个我知道一点，等我找找！’你们聊到很晚。","friend","一条安利消息")]),
e("从路人到关注列表","地铁 / 公交车上","{city}早高峰的车厢挤得有点闷。在零碎的几站路里，你开始区分{artist}的作品风格。有人整理了长达四十分钟的入门物料，一张小卡也恰好出现在二手页面里。你的余额是自己一点点省下来的。",[
 c("整理完整入门清单，以后慢慢看",0,3,"DATA",["story","fun"],"你给收藏夹分了栏目，用三句话写下每个作品的亮点。","organize","我的第一份入坑指南"),
 c("买一张自己最喜欢的普通小卡",45,1,"MOMO",["fashion","youth"],"拿到信封时，卡角比想象中磨损一点，但那张照片还是让你笑了。","collection","第一张小卡"),
 c("只关注作品，不急着认识全部资讯",0,1,"CHILL",["vocal","indie"],"关注列表很短，听歌时间却越来越稳定。你喜欢这种没有任务的节奏。","balance"),
 c("和{friend}交换各自喜欢的片段",0,2,"SOUL",["story","ballad"],"你们发现喜欢的细节不一样，但都能欣赏彼此的理由。","friend")]),
e("第一次正式回归","课桌旁 / 下班后的桌边","新作品定在周五发布。群聊里有人制作时间表，有人展示预购截图。你的{life}安排偏偏变得很满，明早还有一件不能迟到的事。电脑上的倒计时一点点变小，你在便利贴上写下今晚真正想做的事。",[
 c("准时看首播，结束就关掉手机",0,2,"LIVE",["live","dance"],"你看到了最想看的首发舞台，关灯前还在脑内回想副歌。没有熬夜，第二天也顺利。","firststage"),
 c("买一份喜欢的实体版本",125,2,"MOMO",["art","fashion"],"你拆开专辑，把内页翻了很久；其他版本虽然也好看，你决定不必都买。","collection","第一本实体专辑"),
 c("做一份不强迫任何人的回归指南",0,4,"DATA",["story","fun"],"几位新人用你的链接找到了音乐，有人留言说省了不少时间。","organize","回归指引"),
 c("等忙完再认真听，不跟倒计时赛跑",0,1,"SOUL",["ballad","vocal"],"周日的下午终于属于自己，你完整听了一遍新作，反而听到了之前会忽略的和声。","balance")]),
e("年末，第一次给热爱记账","抽屉前","下个月有别的生活开销。你把今年用在{artist}上的时间和钱大致写出来：有些钱带来了很久的快乐，有些只是因为当天大家都在买。{friend}问你是否要一起去一个周末线下活动。",[
 c("划出一笔年度演出储蓄",100,1,"LIVE",["live"],"你把这笔钱放进虚拟储蓄袋，写上‘想亲眼看一次舞台’。","save","第一次演出储蓄记录"),
 c("一起去平价主题聚会",55,3,"RADAR",["fun","youth"],"你们拍了杯套合照，发现真正好玩的是终于见到了只在线上聊天的人。","friend","主题聚会杯套"),
 c("给今年的收藏做一页图鉴",0,3,"MUSE",["art","fashion"],"你把截图、票根和歌单整理成一张年末海报，像给自己写的信。","creative","年末图鉴"),
 c("暂时什么也不买，把预算留回生活",0,1,"CHILL",["vocal"],"你把未花的钱留下，发现热爱并不会因此变少。","balance")]),
e("一封突然来的通知","午休时的消息栏","{artist}发布了一场音乐活动公告，场地在邻近城市，日期正好撞上{life}的一段忙碌期。你查了往返交通，发现票价只是总花费的一部分。{friend}也发来消息，问你要不要一起研究。",[
 c("按总费用做计划，争取合法官方票",0,4,"DATA",["live","story"],"你列出交通、住宿、餐饮和退改条件，决定只在钱与时间都允许时出发。","plan","行程预算表"),
 c("买下官方低价区的票，留好返程钱",260,5,"LIVE",["dance","live"],"订单确认时你很激动，但仍把返程方案保存到了备忘录。","ticket","第一张演出票"),
 c("和搭子约在家看公开演出内容",25,2,"SOUL",["vocal","live"],"你们约好各自准备零食，开着聊天框看舞台，省下路费。","friend"),
 c("不赶这次，等一场时间更合适的演出",0,1,"CHILL",["vocal"],"你把公告收藏后关掉页面。这不是错过人生，只是错过一次活动。","balance")]),
e("票务页面转了很久","网络拥堵的十分钟","开售那天，页面一直显示加载中。群里不断出现截屏，有人说可以用陌生人的加价链接，有人建议去官方候补。你看了一眼余额，手心有点汗。{ticketNote}",[
 c("只看官方渠道，候补不到就接受",0,2,"DATA",["live"],"你没有因为紧张把个人信息交给陌生人。即使结果不确定，规则很清楚。","verify"),
 c("安排一场本地小演出作为替代",85,3,"LIVE",["indie","live"],"你发现自己喜欢现场，不只喜欢一张特定门票。乐队那晚的鼓点意外很棒。","local","本地音乐现场票根"),
 c("做一张‘没抢到也没关系’的电子小卡",0,3,"MUSE",["art","fun"],"有人回复说终于可以松口气。你把自己的遗憾做成了一点温柔。","creative","电子纪念卡"),
 c("关闭页面，去吃一顿正常的饭",0,1,"CHILL",["ballad"],"等你再次打开手机，心情已经平静不少，生活仍然照常。","balance")]),
e("一个人也能出发","车站 / 街角","周末天气忽然转晴。你第一次认真考虑独自参加{city}的音乐相关活动：路线不熟，结束时间有点晚。你提前查看交通，不愿意为一张漂亮的照片去没人的地方。{ticketNote}",[
 c("参加日间公开活动，记录完整路线",80,4,"LIVE",["live","dance"],"散场时你循着预先查好的路线回家，发现独自享受现场也可以很舒服。","attend","日间活动票根"),
 c("去唱片店试听，买一张真正喜欢的作品",95,3,"CHILL",["indie","vocal"],"店里的陌生歌声让你停留了很久。你带走的不只有过去喜欢的风格。","explore","唱片店购物小票"),
 c("邀请{friend}一起去公开展览",60,3,"RADAR",["art","fun"],"你们花半天散步，从海报聊到日常，后来有了不只关于爱豆的话题。","friend","展览合照"),
 c("留在家中，用旧视频写下自己的观察",0,2,"MUSE",["art","story"],"你做了一页舞台色彩分析，原来喜欢和练习可以同时发生。","creative")]),
e("喜欢的风格突然变了","夜里播放的新歌","这次新作的风格和平时完全不同，评论里有人失望，也有人很兴奋。你以前反复循环的作品和它放在一起，像来自两个世界。{memory} 你决定先不看大家的总结，给自己的感觉留一点位置。",[
 c("完整听三遍，给新风格一次机会",0,3,"CHILL",["rnb","indie"],"第三遍时你听出了编曲里很细的变化，虽不会全盘喜欢，却愿意保留这首歌。","explore"),
 c("研究视觉叙事，尝试解读设计",0,3,"MUSE",["art","dark"],"你截下几处呼应的场景，做成概念拆解，而不是替艺人解释所有决定。","creative","新作视觉笔记"),
 c("诚实保留旧歌，接受审美变化",0,1,"MOMO",["youth","fashion"],"你让旧歌继续留在喜欢的列表里，也不要求新作品必须符合自己的期待。","collection"),
 c("和搭子聊意见，但不争谁更真心",0,2,"SOUL",["story","ballad"],"你们最终意见仍不同，却没有影响下次见面。","friend")]),
e("屏幕另一边的消息","凌晨的群聊","群聊突然刷出一张没有来源的截图，说{artist}取消了一项工作。不同转述越传越夸张，你看到熟悉的人开始争论。明天你还有{life}安排，手机却一直震动。",[
 c("只引用可核实的官方公开信息",0,2,"DATA",["story","fun"],"你暂停转发未经核实的内容，把真正能查证的公告单独整理，争论没有被你继续放大。","verify","信息核验笔记"),
 c("提醒朋友别急着下结论，然后静音",0,1,"SOUL",["ballad"],"你留下一句温和的话，第二天醒来再看可靠更新。","balance"),
 c("停止围观，听一张其他歌手的专辑",0,2,"CHILL",["vocal","indie"],"你发现不必用焦虑来维持喜欢。那晚的意外新歌成了新的收藏。","explore"),
 c("整理讨论中真正和作品有关的内容",0,3,"RADAR",["fun","story"],"你把消息分成‘已确认’和‘待查证’，分享给需要的人，没有添加猜测。","verify")]),
e("第一次收到陌生同担的回信","信箱旁的黄昏","你收到一份来自外地同担的交换邀请。卡片是手工做的，照片里能看见裁纸不齐的边。对方提出在公开活动交换，不需要透露家庭住址。你在自己的抽屉里翻看已有的小东西。{memory}",[
 c("只在公开活动交换一份平价手作",25,3,"MOMO",["fashion","art"],"你收到了写着‘祝你今天开心’的小卡，背面是对方亲手画的星星。","collection","手作交换小卡"),
 c("设计一份电子模板供大家免费使用",0,4,"MUSE",["art","fashion"],"有人用不同颜色打印你的图案，你第一次感到设计被真正使用。","creative","电子应援模板"),
 c("约{friend}同行，认识新伙伴",25,3,"RADAR",["fun","youth"],"新同担分享了自己的歌单，你们在公开场地交换礼物，没有私下透露敏感信息。","friend"),
 c("礼貌拒绝交换，只线上说谢谢",0,1,"CHILL",["vocal"],"你选择保留自己的空间，仍然送出一句真诚的祝福。","balance")]),
e("小小的生日应援桌","社区咖啡馆内","{artist}的作品发行纪念日快到了。有同担在联系一家允许小型主题布置的咖啡馆，想做一张桌面的免费展览。场地方确认了人数、清洁和使用图片的规则，不鼓励大额支出。你被问愿不愿意参与。",[
 c("负责时间表、分工和场地确认",30,5,"DATA",["live","fun"],"活动准时开始，你们按人数预留物料，结束后把桌面恢复原样。","organize","活动流程单"),
 c("做原创主题设计和手帐素材",40,5,"MUSE",["art","fashion"],"你设计的图案没有复制版权素材，打印出来的颜色比电脑上深了一点，但大家很喜欢。","creative","原创纪念主题海报"),
 c("带少量自制礼物参加",35,3,"MOMO",["fashion","youth"],"你带的十张小卡刚好分完，留下一张合照给自己。","collection"),
 c("只参加公开开放时段，享受聊天",20,2,"SOUL",["fun","story"],"你和别人聊到日常，轻松地喝完一杯饮料就离开。","friend")]),
e("学业或工作突然更忙","凌晨还亮着的台灯","这段时间{life}堆在一起。你发现自己连续几天带着耳机睡着，喜欢的节目更新也没看完。桌角还是那件熟悉的东西。{memory} 你想重新安排一下日程。",[
 c("把纷杂资讯缩成每周一次的清单",0,2,"DATA",["story"],"你取消不必要的推送，固定在周末浏览；信息变少，效率反而高了。","organize"),
 c("设好休息时间，听完两首歌就收手机",0,1,"CHILL",["ballad","vocal"],"这几天睡得踏实了一点，喜欢的歌曲也重新变成快乐。","balance"),
 c("把作品中的灵感用在自己的项目里",0,4,"MUSE",["art","story"],"你借鉴的是表达思路和配色逻辑，自己的任务也完成得更顺利。","creative"),
 c("和{friend}说最近不能及时回复",0,1,"SOUL",["fun","ballad"],"对方回应‘没事，忙完再聊’，关系没有因暂停而消失。","friend")]),
e("旧照片被翻出来","收拾小房间","你整理桌面，在旧盒子里发现一张早期照片。三年过去，你的生活节奏已经和刚认识{artist}时很不一样。现在的{life}让你开始考虑：旧的喜欢，是不是一定要以同一种方式留下？{memory}",[
 c("做一本自己的追星年鉴",50,4,"MOMO",["fashion","art"],"你把年份、喜欢的作品和真实生活写在一起，不只记录艺人，也记录自己。","collection","三年年鉴"),
 c("选十首歌重做私人歌单",0,2,"CHILL",["vocal","rnb"],"每个年份的第一首歌都像打开一扇窗。你留下了声音，而不是所有物料。","playlist","三年精选歌单"),
 c("把学到的事整理成作品集练习",0,4,"MUSE",["art","story"],"你不止在收藏，更积累了能被自己使用的表达技能。","creative","创作练习册"),
 c("给{friend}发一张旧合照",0,2,"SOUL",["ballad","fun"],"对方记得当时的天气，你却只记得那天的歌，两份回忆拼成了完整的一天。","friend")]),
e("远一点的现场","城市地图前","一场巡演增加了你能到达的城市。你查好公开交通、官方售票和返程时间，发现这不是一次只买票就能完成的旅程。{ticketNote} 这一次，你为真正重要的体验做决定。",[
 c("预算内走一次周末短途音乐旅行",420,6,"LIVE",["live","dance"],"你走进灯亮起来的场馆，那几个小时很值得；离开时也照着事先计划安全返程。","attend","周末旅行票根"),
 c("安排{city}的独立音乐演出",110,3,"CHILL",["indie","rock","live"],"你在很小的场地里听到了真实的乐器声，学会欣赏更多声音。","explore","独立演出票根"),
 c("给同行伙伴做路线手册",15,4,"DATA",["live","story"],"你把集合点和公共交通整理成简单地图，让大家清楚各自的安排。","plan","同行路线手册"),
 c("看官方公开演出片段，留钱给生活",0,1,"SOUL",["vocal","ballad"],"你在晚上认真看了一段公开返场，心里仍然是亮的，也不用为预算透支。","balance")]),
e("另一种语言的副歌","朋友发来的歌单","{friend}分享了一位来自另一个娱乐市场的新人。你听不太懂歌词，却对旋律记忆深刻。推荐列表里出现了舞蹈、乐队和电影配乐，熟悉的{artist}不再是唯一窗口。",[
 c("做一个跨语言的新歌歌单",0,3,"RADAR",["indie","fun","rnb"],"你给每首歌写下第一次聆听的感觉，慢慢形成自己的音乐地图。","explore","跨语言歌单"),
 c("查找正式译文，了解作品表达的背景",0,3,"LOVE",["story","ballad"],"你知道了歌词的主题，却没有把歌手和歌词角色简单等同。","story","歌词笔记"),
 c("比较不同舞台的编舞与灯光",0,3,"LIVE",["live","dance","art"],"你发现不同市场的现场风格各有魅力，不再只用一种标准评价。","firststage"),
 c("仍听最喜欢的几首歌，偶尔换一换",0,1,"SOUL",["vocal","ballad"],"你没有给自己规定必须探索多少，新鲜感和熟悉感和平共处。","playlist")]),
e("一个让人犹豫的联名","商场橱窗前","一家店推出了纪念联名。包装上有你喜欢的配色，旁边有人拆开了好几盒重复款。商品并不是你的生活必需品，手中虚拟预算也有其他用途。你站在货架前，真正想要的到底是什么？",[
 c("挑自己确定喜欢的单品，不买随机重复款",90,2,"MOMO",["fashion","art"],"你带走一个每天都能用的东西。比起拆满一桌盒子，它显得更有意义。","collection","日用联名物"),
 c("研究包装设计，回家做原创练习",0,3,"MUSE",["art","fashion"],"回到桌边时，你已经有了三组新的配色想法。","creative"),
 c("把钱留作演出储蓄",100,1,"LIVE",["live"],"你把预算记到想体验的未来行程里，明确了真正重要的东西。","save"),
 c("拍下橱窗记住这一刻，然后离开",0,1,"CHILL",["youth","vocal"],"漂亮的东西和拥有的东西不必一样多。你拍完照片去买了晚饭。","balance")]),
e("搭子的选择和你不一样","两人的聊天窗口","{friend}说最近开始喜欢完全不同风格的艺人，也不一定每次都能一起看{artist}的内容。你们认识已久，过去有许多共同话题。{memory} 此刻的感觉有点复杂。",[
 c("各推荐三首自己的新歌，互相听",0,2,"RADAR",["rnb","fun","indie"],"你们发现仍有重合的听歌口味，甚至获得一个新的共同歌单。","friend","交换歌单"),
 c("直接表达遗憾，也尊重对方的选择",0,1,"SOUL",["ballad","story"],"你们聊清楚了彼此的期待，关系没有被兴趣变化绑住。","friend"),
 c("尝试认识更多同好，参加公开活动",30,3,"DATA",["fun","live"],"你扩展了自己的兴趣圈，同时保留和老朋友的联系方式。","organize"),
 c("允许自己独处，通过作品照顾心情",0,2,"LOVE",["story","ballad"],"那一晚你写了一段日记，第二天仍可以自然地跟搭子聊别的话题。","story","变化日记")]),
e("第一次把兴趣写进简历","桌面上的空白文档","{life}里出现了一个需要介绍自己能力的机会。你回想几年以来做过的事：不管是独自整理作品、参加现场，还是和别人合作，里面可能都有一些技能。{memory} 你打算写一段真实的经历，不夸大成果。",[
 c("整理真实的活动经验与协作记录",0,4,"DATA",["live","story"],"你把自己负责的事项和实际结果写清楚，知道组织兴趣活动也是一种实践。","organize","经历整理稿"),
 c("整理原创设计、摄影或剪辑练习",0,4,"MUSE",["art","fashion"],"你标注哪些是自己的原创、哪些素材只作学习，形成一页有依据的作品说明。","creative","兴趣作品集"),
 c("写一段音乐品味与自我表达的短文",0,3,"LOVE",["story","vocal"],"你把作品如何启发自己写得很具体，避免把私人情绪当成对他人的评价。","story","自我介绍草稿"),
 c("保留兴趣作为纯粹的休息，不强行变现",0,1,"CHILL",["vocal","indie"],"你决定不是所有热爱都必须证明价值，也给自己留出没有绩效的时间。","balance")]),
e("新人的第一场小型活动","唱片店的小舞台","你看到一个不太为大众熟悉的音乐项目，活动在一家公开唱片店举办。门票不贵，现场可能只有几十人。你曾经对大型舞台特别熟悉，现在想想小型作品是否也值得认真发现。",[
 c("去听公开小型现场，不预设结果",70,4,"LIVE",["live","indie","rock"],"你听到现场乐器的一点不完美，也感受到了真切的气氛。","local","小型现场票根"),
 c("写一篇关于公开作品的入门推荐",0,3,"RADAR",["indie","story"],"你列出喜欢的歌和可能对谁有吸引力，不把热度当成唯一标准。","explore","宝藏作品推荐"),
 c("看看独立制作的封面设计",0,3,"MUSE",["art","fashion"],"小体量的创意给了你新的想法：不一定要昂贵，视觉才能有辨识度。","creative"),
 c("先试听公开发行的几首歌",0,1,"CHILL",["indie","vocal"],"你发现自己喜欢其中一首，于是单独加入歌单，而没有马上决定成为粉丝。","playlist")]),
e("突然空出来的周末","午后的阳台","一个原定行程临时取消。天气意外很好，手机里有待看的花絮和新节目，朋友也问你要不要吃饭。{memory} 你意识到终于有一整段时间可以自己选择。",[
 c("修复收藏相册和票根，留一份纸质记录",20,3,"MOMO",["fashion","art"],"你擦干净收藏袋，把票根按年份排好，看到一条自己走过的时间线。","collection","票根册"),
 c("去街区找一场开放的音乐放映或展览",45,3,"RADAR",["fun","art","indie"],"你带着好奇出门，意外发现了一个很有趣的本地活动。","explore"),
 c("约搭子吃饭，只聊生活也可以",50,3,"SOUL",["fun","ballad"],"饭桌上聊起工作、学习和最近的快乐，比转发资讯更像在互相陪伴。","friend"),
 c("不安排任何追星任务，休息一下",0,1,"CHILL",["ballad","vocal"],"你晒了会儿太阳，晚些才打开音乐，不再为没看完的内容内疚。","balance")]),
e("变化中的住处与日程","搬动纸箱的下午","生活有了新的变化。你要重新安排时间，物品也需要筛选。桌面放不下那么多东西，几件物品突然变得很有纪念意义。你想在不影响生活需求的情况下保留喜欢。{memory}",[
 c("认真挑选最喜欢的少量纪念物",0,3,"MOMO",["fashion","youth"],"你只留下几件真正会想念的东西，给它们腾出一个整齐的位置。","collection"),
 c("把生活时间和兴趣计划重新排一遍",0,3,"DATA",["story","live"],"你固定了空闲时段，同时给突发情况留下缓冲，不再每一场更新都追。","organize"),
 c("拍下收藏，做成个人数字档案",0,4,"MUSE",["art","story"],"你清楚记录物品的意义，不用一直占用真实房间。","creative","数字收藏档案"),
 c("尝试用音乐让新环境慢慢熟悉",0,2,"SOUL",["ballad","vocal"],"一首以前经常听的歌在陌生的房间响起来，你感觉自己正在安顿下来。","playlist")]),
e("新的合作邀请","消息里的活动草图","熟悉的同担想做一份公开发行作品的主题交流活动，让你参与。细则写明无强制消费、无未授权商用印刷、负责人员不会接触他人的敏感资料。你现在有自己的{life}，需要决定能承担多少。",[
 c("只承担一个明确岗位并定好截止日期",30,5,"DATA",["fun","live"],"你按时交付分工，也及时拒绝额外超出能力的任务，合作反而更稳定。","organize","合作分工记录"),
 c("负责原创海报与排版，提前确认使用范围",25,5,"MUSE",["art","fashion"],"你的设计在活动页面展示，别人能清晰看到创作者标注。","creative","原创活动物料"),
 c("做一份歌单和公开作品介绍",0,3,"RADAR",["vocal","indie","story"],"参加者按喜好试听新作品，交流从作品开始而不是从数据排行开始。","explore"),
 c("作为普通访客到场，保留个人时间",20,2,"SOUL",["fun","story"],"你在自己有余力时参与，在疲惫时离开。朋友理解你的选择。","balance")]),
e("舆论突然喧闹起来","通勤途中","一条关于{artist}作品的争议讨论被推上了信息流。有人用极端措辞拉人站队，也有人认真讨论作品本身。你想起曾经因通知而紧张的日子。{verifyNote} 现在你可以选择自己的参与方式。",[
 c("只谈可确认的公开作品，不参与人身攻击",0,2,"DATA",["story","art"],"你保留有依据的观点，也尊重别人不喜欢同一作品的权利。","verify"),
 c("用理性评论分享自己的聆听感受",0,2,"CHILL",["vocal","indie"],"你不转发情绪化的帖子，只留下关于音乐本身的看法。","balance"),
 c("和朋友交换看法，约好不争输赢",0,2,"SOUL",["fun","ballad"],"你们谈过不同意见，也及时结束讨论，晚饭照样聊得愉快。","friend"),
 c("做一份独立的作品赏析练习",0,4,"MUSE",["art","story"],"你将视线从舆论转回创作，以清晰的作者视角表达审美判断。","creative")]),
e("纪念日不必盛大","房间灯光下","又到了你开始关注{artist}的月份。信息流里充满各式纪念计划，你很清楚现在的自己与第一年不同。{memory} 你想用一个不让生活太累的办法承认过去这些年。",[
 c("选一场最想重看的舞台，认真看完",0,2,"LIVE",["live","dance"],"灯光和熟悉的旋律重叠，你重新理解了最初那份热爱。","firststage"),
 c("给过去的自己写一封不公开的信",0,2,"LOVE",["story","ballad"],"你写了喜欢的原因，更写了这几年真正经历的变化。","story","给过去自己的信"),
 c("整理一盒最值得留下的纪念物",25,3,"MOMO",["fashion","art"],"那盒东西变成时间的证据，不再是必须完成的收藏任务。","collection"),
 c("和搭子分享今年最喜欢的一首歌",0,1,"SOUL",["vocal","fun"],"对方回了一首自己的歌，纪念日变成一次简单的互相陪伴。","friend")]),
e("生活有了新的方向","一张临时日程表","第七年，你的日程比最初更不可预测。{life}意味着你要做更多独立决定。朋友问你是否想参加一个远距离的活动，而你也在考虑近期自己的目标。{ticketNote}",[
 c("只选择预算内、时间充裕的一次活动",180,4,"LIVE",["live","dance"],"你筛掉了不合适的行程，留下真正值得的一次体验。","attend","有余力的演出计划"),
 c("规划本年度兴趣与生活的比例",0,3,"DATA",["story","live"],"你清楚标出了不能占用的时间，不再用兴趣逃开当前责任。","balance"),
 c("开始一个与音乐相关的独立创作",0,4,"MUSE",["art","indie"],"你给自己的项目设了小目标，音乐不仅是消费，也成为表达。","creative","独立项目草图"),
 c("不参加这次，将精力留给眼前目标",0,1,"CHILL",["vocal","ballad"],"你感到一丝遗憾，但更确定自己可以随时回到作品旁边。","balance")]),
e("一件迟来的小礼物","快递柜前","你取到自己选择的一封公开店铺的纪念信封，里面是纸质印刷物。纸张的触感让你想起几年前第一次拆开收藏时的快乐。如今你不再什么都想拥有，留下或送出都成了选择。",[
 c("把它和早期小卡放在一起",0,2,"MOMO",["fashion","art"],"你给信封写上日期，不是为了凑齐数量，而是为了记住这一次。","collection","迟来的纪念信封"),
 c("赠给公开交换活动里需要的人",15,3,"SOUL",["fun","story"],"你让一件不必拥有的东西去往真正喜欢它的人那里，自己也有新的回忆。","friend"),
 c("用它做拼贴灵感，不直接复制商业素材",0,3,"MUSE",["art","fashion"],"你重新思考了纸感、留白与颜色，创作比原样复制更有意思。","creative"),
 c("决定以后仅保留数码歌单",0,1,"CHILL",["vocal","indie"],"你保留了歌曲与记忆，而不需要所有实体物品。","balance")]),
e("一眼认出熟悉的旋律","陌生城市的街边","你有机会去一个新的地方，也许是出差、学习或短途旅行。经过店铺时一段熟悉的旋律响起来，那恰好是{artist}某个时期的作品。时隔多年，那种声音仍让你放慢脚步。",[
 c("找到一场当地公开音乐演出",100,4,"LIVE",["live","indie"],"你听到了本地音乐的特别之处，旅程从打卡变成了一段新的体验。","attend","异地音乐票根"),
 c("把沿路遇到的声音整理成城市歌单",0,3,"RADAR",["indie","rnb"],"不同地点配上不同的歌，你为自己建立了一份声音地图。","explore","城市声音地图"),
 c("留一张街景照片并写下感受",0,2,"LOVE",["story","ballad"],"照片上没有艺人，却成了你与那些歌曲共同生活的证明。","story","街角照片"),
 c("悄悄循环那首歌，继续走自己的路",0,1,"SOUL",["ballad","vocal"],"音乐陪你路过陌生街道，既熟悉，又不妨碍你探索新的生活。","playlist")]),
e("对着一整页旧账单","年末整理时","你看见多年兴趣支出的虚拟记录。每次决定都留有小小的痕迹，有些投入很值得，有些只是当时的氛围。你不希望通过花了多少钱证明喜欢程度，而想找到更舒服的规律。",[
 c("列出最值得的体验，明年优先选择它们",0,2,"DATA",["live","story"],"你找到了自己真正满意的支出类型，决定未来给必要生活开销优先权。","organize"),
 c("精简收藏，不以转卖获利为目标",0,2,"MOMO",["fashion","art"],"整理之后抽屉清爽起来，最有意义的物品变得更显眼。","collection"),
 c("留点合理预算给下一场喜欢的现场",100,1,"LIVE",["live"],"你的演出计划不再追求次数，只看当时有没有时间和负担能力。","save"),
 c("不再给自己打卡，优先安排生活",0,1,"CHILL",["vocal","ballad"],"你承认快乐不能由金额和频率衡量；喜欢可以很轻。","balance")]),
e("从第一首歌出发","春天的耳机里","第八年春天，你再次听见最初吸引你的风格。刚认识{artist}时手里是{object}，如今你拥有自己的听歌习惯、生活节奏与故事。{memory} 你开始为这段人生整理最后几页。",[
 c("回看最早的舞台，记下一处打动自己的细节",0,2,"LIVE",["live","dance"],"你终于看懂了当年只觉得震撼的细节，也知道自己为什么一次次想看现场。","firststage"),
 c("做一张从最早到现在的音乐地图",0,4,"CHILL",["vocal","indie","rnb"],"你的歌单不再只有同一种声音，八年也被完整串起来。","explore","八年音乐地图"),
 c("将创作和纪念物做成一张独立海报",0,4,"MUSE",["art","fashion"],"你看见自己的审美一点点成长，热爱变成了真实的个人表达。","creative","八年原创海报"),
 c("邀请{friend}一起回忆，不局限于艺人",0,2,"SOUL",["fun","ballad"],"你们发现这些年最大的变化，原来是各自渐渐能照顾自己。","friend")]),
e("几年未见的老朋友","熟悉的街口","{friend}发来一条消息，说最近恰好有空回来。你们可能还有共同喜欢的作品，也可能听着完全不同的音乐。以前的记录没有消失：{memory}",[
 c("约一场共同想看的公开演出",95,4,"LIVE",["live","fun"],"你们重新从灯光和人群里找到一次共同经历，而不必重演过去。","attend","老友音乐约会"),
 c("选一家咖啡馆，把故事好好聊完",45,3,"SOUL",["ballad","fun"],"你们交换生活近况，承认兴趣只是相识的契机，不是感情的全部。","friend","老友相聚"),
 c("交换自己近几年最喜欢的作品和创作",0,3,"RADAR",["story","art","indie"],"彼此的推荐包含许多不同风格，那份好奇没有断掉。","explore"),
 c("各自忙碌，留下一条温柔的长消息",0,1,"LOVE",["story","ballad"],"你感谢这份曾共同拥有的热爱，同时允许友谊有自己的节奏。","story")]),
e("最后一次为舞台做选择","夏末的窗台","你发现还有几件很想做的追星事，却也清楚未来仍有很多机会。你已经不再把每次错过都当作重大遗憾。今天的预算、日程和喜好，决定你要怎样为下一段生活留一个出口。",[
 c("安排一场适合自己的公开现场",150,4,"LIVE",["live","dance"],"你选的是自己喜欢的作品，而不是大家都说必须去的场次。","attend","最后一场模拟现场票根"),
 c("为下一段生活制作一份主题作品",0,4,"MUSE",["art","story"],"内容与视觉终于完全由你决定，给未来的自己保留了一个起点。","creative"),
 c("整理几位值得发现的不同风格艺人",0,3,"RADAR",["indie","fun","rnb"],"你继续带着好奇进入音乐世界，也不要求自己的口味永远固定。","explore"),
 c("不刻意追逐仪式感，留时间给生活",0,1,"CHILL",["vocal","ballad"],"你发现结束一段阶段不一定需要盛大的仪式，平静也很完整。","balance")]),
e("把这八年交给记忆","冬夜，最后一页手帐","冬夜的{city}，桌上的东西不再像第一年那样陌生。{artist}陪伴了这段故事的许多碎片，{friend}也走过其中一些路。你翻到最后一页，没有规定必须写一个怎样的结局。你最想留下的是什么？",[
 c("那些确确实实站在现场、听见声音的瞬间",0,2,"LIVE",["live","dance"],"你在结尾画下舞台灯。无论后来生活走向哪里，你都曾认真体验过那一刻。","attend","最后一页：现场"),
 c("自己创造的东西，以及曾一起努力的伙伴",0,2,"MUSE",["art","story"],"你把经历写成一份独立作品，也给每次善意合作留了一个位置。","creative","最后一页：创造"),
 c("在生活里一直温柔陪伴自己的歌与人",0,2,"SOUL",["ballad","vocal"],"你写下几首熟悉的歌，感谢默默留下的快乐，也允许彼此继续向前。","story","最后一页：陪伴"),
 c("不受定义地去探索每一个新的兴趣",0,1,"RADAR",["indie","fun"],"你在末页留下空白，下一次心动也许会来自完全不同的方向。","explore","最后一页：自由")])
];
export type Entry={scene:Scene;choice:Choice;year:number;season:string;result:string;budget:number;hours:number};
export type Snapshot={budget:number;reserve:number;spent:number;hours:number;codes:Record<Code,number>;tags:Partial<Record<Tag,number>>;marks:Record<string,number>;items:string[];log:Entry[]};
const blankCodes=()=>Object.fromEntries(personalities.map(p=>[p.code,0])) as Record<Code,number>;
const lifeText=(start:string,step:number)=>start==="高中生"?(step<8?"高中学习":step<24?"大学学习":"初入职场的工作"):start==="大学生"?(step<16?"大学里的课程和项目":"初入职场的工作"):"工作和个人生活";
const allowance=(run:Run,step:number)=>{const i=identity(run);return Math.max(20,i.allowance+Math.floor(step/4)*5+(i.stage==="高中生"&&step>=8?20:0)+(i.stage!=="初入职场"&&step>=24?25:0)+(draw(run.seed,step+130)<.2?-25:0))};
export function hoursAt(run:Run,step:number){const life=lifeText(identity(run).stage,step);return (life.startsWith("高中")?4:life.startsWith("大学")?5:6)+(draw(run.seed,step+80)>.6?1:0)}
function interpolate(value:string,run:Run,step:number,s:Snapshot){const i=identity(run);const memory=s.items.length?"你还记得「"+s.items[s.items.length-1]+"」带来的感觉。":"你想起入坑时那段简单的音乐。";const ticketNote=s.marks.attend?"你已经有过现场体验，知道返程和时间安排同样重要。":s.marks.ticket?"你早先留下过一次官方门票记录，这次仍需核对新的安排。":s.marks.save?"之前的演出储蓄记录提醒你，先确认总费用再决定。":"你还没有把远行当成必需的追星仪式。";const verifyNote=s.marks.verify?"你之前已经做过信息核验，这次也记得先找源头。":"你决定让判断慢一点。";const vals:Record<string,string>={...i,year:String(i.year),budget:String(i.budget),allowance:String(i.allowance),life:lifeText(i.stage,step),memory,ticketNote,verifyNote};return value.replace(/\{(\w+)\}/g,(_,k)=>String(vals[k]??""))}
function variant(run:Run,step:number,s:Snapshot,base:Scene):Scene{
 const m=s.marks;
 if(step===5&&m.ticket){return e("出发前的临时变更","手机上的订单通知","你之前买到了官方低价区门票，原以为只剩下等演出。现在同行的时间安排出了变化，交通时刻也需要重新确认。{friend}问你是否愿意改计划。你把订单详情和官方退改信息重新打开，决定不勉强自己。",[
 c("重新确认交通与公开场馆，按预算出发",70,4,"LIVE",["live","dance"],"你提前到达公开场馆，顺利看到了原来期待的舞台，返程也有充足时间。","attend","初次正式现场票根"),
 c("联系正规渠道核对规则，再决定退出",0,2,"DATA",["story","live"],"你认真阅读了订单规则，没有去找陌生代办。即使不能一次解决，也优先保证生活安排。","verify","订单核验记录"),
 c("和搭子商量改成本地公开音乐活动",35,3,"RADAR",["fun","indie"],"两个人在方便的地方见面，不因原先的计划绑住对方。","friend"),
 c("不为沉没成本勉强出发，先处理生活",0,1,"CHILL",["vocal","ballad"],"你不要求自己为已经付出的积分承担更多压力，把安全与时间放在第一位。","balance")])}
 if(step===2&&run.setup.stage!=="初入职场"&&draw(run.seed,202)<.3){return e("回归日撞上了重要任务","桌上摊开的日程表","{artist}的新作时间突然确定，就在你需要完成{life}的重要任务的前一天。通知不停弹出，你把耳机放在桌边。明天之后还有正式公开发行内容，不必为一次倒计时打乱生活。",[
 c("优先完成任务，晚点看公开舞台",0,1,"CHILL",["vocal","live"],"任务终于完成，你给自己倒了杯水，放心打开作品。","balance"),
 c("留出一小时听主打，不再刷新提醒",0,1,"LIVE",["dance","live"],"短短一段时间已经足够开心，之后你回到自己的日程。","firststage"),
 c("约搭子周末交换最喜欢的片段",0,2,"SOUL",["fun","ballad"],"搭子没有催促你，周末的分享反而更有耐心。","friend"),
 c("把回归视觉记进灵感册，忙完再创作",0,2,"MUSE",["art","fashion"],"你留下一张简短笔记，没有把创作变成新负担。","creative","回归灵感备忘")])}
 if(step===11&&draw(run.seed,211)<.32){return e("手机存储空间告急","晚上的文件管理页","旧手机提示储存空间不足，{life}也需要保存资料。你发现相册里有很多重复的截图和没看完的视频。{memory} 现在你要给真正重要的记录留出地方。",[
 c("整理个人收藏，只保留真正有意义的照片",0,3,"MOMO",["art","fashion"],"你按年份整理相册，重复文件减少了，回忆并没有变少。","collection","精简电子相册"),
 c("列一份链接索引，不再保存重复文件",0,3,"DATA",["story","fun"],"你保留公开作品来源和必要笔记，设备腾出了很多空间。","organize","作品链接索引"),
 c("将个人原创练习另外备份",0,3,"MUSE",["art","story"],"你发现真正属于自己的创作比囤积素材更珍贵。","creative"),
 c("关掉自动下载，留空间给日常生活",0,1,"CHILL",["vocal"],"你把空间留给工作或学习，习惯也变得更轻松。","balance")])}
 if(step===16&&m.friend===0){return e("一条让人犹豫的同好留言","公开作品讨论区","你一直习惯自己欣赏{artist}，很少与其他同好互动。今天有人在你的作品收藏留言里认真问歌名，对方并没有索取私人资料。你可以决定是打开一个社交窗口，还是继续享受独处。",[
 c("回复公开歌名，并推荐两首相似风格",0,1,"RADAR",["fun","indie","vocal"],"你分享了音乐，意外获得一个不同市场的推荐。","explore"),
 c("简洁回复，不交换任何个人资料",0,1,"SOUL",["story","ballad"],"你保持了舒适边界，也留下了一次温柔交流。","friend"),
 c("整理一张公开作品入门表",0,3,"DATA",["art","story"],"你让新人更容易听到作品，又不必承担长期社交责任。","organize","公开推荐表"),
 c("不回复，继续听自己的歌单",0,1,"CHILL",["vocal","indie"],"独处也是有效的兴趣方式，你不用强迫自己参与社交。","balance")])}
 // Meaningful callbacks alter available choices and scenes, while keeping the same choice count.
 if(step===7&&m.creative){return e("你的第一篇作品解读被看见","深夜的消息提醒","新作风格有些陌生。你以前做的原创视觉笔记被同担发现，一位朋友问能否在公开讨论里引用它，并注明出处。{memory} 你想决定是否继续表达自己的审美。",[
 c("补充研究，撰写更完整的原创解读",0,4,"MUSE",["art","dark"],"你写明解读只代表自己的理解，并允许署名分享。","creative","署名作品解读"),
 c("确认引用范围，帮忙搭建作品资料页",0,4,"DATA",["story","art"],"你们建立出处规则，资料页可以帮助新人了解公开作品。","organize"),
 c("单纯听新歌，允许这次不创作",0,2,"CHILL",["rnb","vocal"],"你不把创作爱好变成任务，重新获得了聆听的乐趣。","balance"),
 c("与{friend}聊新旧风格的差异",0,2,"SOUL",["fun","story"],"你们承认各自偏好不同，也感谢作品带来新话题。","friend")])}
 if(step===10&&m.organize){return e("第一次接到活动分工邀请","公开的活动筹备群","早先整理的指南让大家发现你很可靠。现在有一个虚构的纪念小展览需要志愿分工。有三个明确岗位，场地方同意了小规模布置，你可以按自己的空闲时间决定是否加入。",[
 c("认领协调与清洁交接，明确人数上限",20,5,"DATA",["live","fun"],"你把任务拆给各位志愿者，现场没有拥挤也没有强迫消费。","organize","志愿者分工表"),
 c("制作原创桌牌与导览图",20,4,"MUSE",["art","fashion"],"你画出的导览清晰又有辨识度，大家按要求在展示后撤下。","creative","展览导览图"),
 c("仅认领一小时接待",0,2,"RADAR",["fun","story"],"你认识几个新朋友，也没有承担超出安排的责任。","friend"),
 c("礼貌拒绝组织，作为访客支持",15,2,"SOUL",["ballad","fun"],"大家理解这次你需要休息，合作关系依然友好。","balance")])}
 if(step===13&&m.save){return e("储蓄袋终于有了去处","周末车次的搜索页","你以前给未来演出留过预算，如今有一场官方公开巡演，选中的城市可以当日往返。{ticketNote} 你把普通交通、餐饮与应急费用都算进去了，终于可以认真考虑是否出发。",[
 c("按完整预算买官方低价票与往返行程",340,5,"LIVE",["dance","live"],"你兑现了早期设定的小目标，现场的感受比收集更多门票重要。","attend","储蓄兑现的票根"),
 c("与{friend}选择邻近城市的平价演出",160,4,"RADAR",["live","fun"],"你们选择舒适路线，也找到真正想听的舞台。","friend","双人现场记录"),
 c("延后远行，把计划表继续完善",0,2,"DATA",["story","live"],"你把应急和返程时间再检查一遍，没有为赶机会而打乱生活。","plan"),
 c("放弃这次，储备留给生活其他目标",0,1,"CHILL",["vocal","ballad"],"你为自己的优先级做了决定，早期的存钱习惯也没有浪费。","balance")])}
 if(step===17&&m.creative>=3){return e("你为原创作品找到一个位置","作品集的空白页","你已经做过好几份原创视觉练习；最近{life}需要一次展示成果。你重新打开旧工程，发现最早的排版和现在很不一样。你考虑如何把这些作品变成可以准确介绍的个人经历。",[
 c("整理原创过程、反馈和最终作品",0,4,"MUSE",["art","fashion"],"你的作品集有清晰的过程与版权标注，每一页都在说自己实际做了什么。","creative","原创过程作品集"),
 c("整理协作项目中自己贡献的部分",0,4,"DATA",["story","fun"],"你没有夸张成就，只列出可验证的责任和成果。","organize","协作项目说明"),
 c("写下审美变化，但不把兴趣当工作",0,2,"LOVE",["story","ballad"],"你留下了一篇个人记录，让创作保持轻松的空间。","story"),
 c("先完成眼前任务，作品日后再整理",0,1,"CHILL",["vocal"],"你把工作文件备份，然后照顾眼前更迫切的责任。","balance")])}
 if(step===20&&m.collection>=3){return e("一箱收藏，一次重新选择","地板上的三个纸箱","几年间你留下了不少纸物和纪念品，如今生活空间需要重新安排。你认得其中一些日期，也清楚有些东西只是当时跟风时买的。{memory} 你要决定怎样带着它们继续生活。",[
 c("只留最有故事的十件物品",0,3,"MOMO",["fashion","art"],"每一件都拥有具体的回忆，数量减少后你反而更能看到它们。","collection","精选收藏十件"),
 c("用照片与文字做成数字博物馆",0,4,"MUSE",["art","story"],"你保留住真实的回忆，把不必要的物品从空间释放出去。","creative","个人数字博物馆"),
 c("在规则明确的公开活动分享多余手作",15,3,"RADAR",["fun","youth"],"物品到了真正会欣赏它们的人手里，交流也变得简单。","friend"),
 c("重新规划空间，暂时不新增物品",0,1,"CHILL",["vocal"],"你拥有安静整齐的角落，同时不必否定曾经的快乐。","balance")])}
 if(step===24&&m.friend>=4){return e("搭子提出一个新的约定","周末的聊天窗口","你和{friend}已经分享过许多次快乐。现在对方的生活变化了，不一定能再按同样节奏参与活动。你们提出一个新的约定：不催促、不比较，在有余力时共享兴趣。",[
 c("每隔一段时间挑一个共同喜欢的现场",180,4,"LIVE",["live","fun"],"你们尊重彼此日程，对真正想去的活动才做决定。","attend","新的同行约定"),
 c("每月交换一首歌，不规定立即回复",0,1,"SOUL",["ballad","vocal"],"友谊没有硬性打卡，分享变成很轻的问候。","friend","每月交换歌"),
 c("一起策划低成本原创主题作品",0,4,"MUSE",["art","story"],"你们各自在方便的时候交付，合作成为友谊的延伸。","creative"),
 c("保持各自独立，也欢迎彼此认识新朋友",0,2,"RADAR",["fun","indie"],"你们开始拥有更多不同的世界，而联系并未因此减少。","friend")])}
 if(step===28&&m.attend>=3){return e("你记得不同场馆的灯","八年的票根旁","你不只参加过一次公开演出。旧票根上的日期、城市和天气，各自对应不同的生活阶段。{memory} 当初那个反复观看短片的人，如今知道自己想在现场寻找什么。",[
 c("只选真正想去的一场，给下一年留位置",120,3,"LIVE",["live","dance"],"你更加清楚不是越多越好，而是能认真体验的时刻更有意义。","attend","下一年现场愿望"),
 c("按风格整理自己的音乐现场地图",0,3,"DATA",["live","story"],"你记录自己喜欢的舞台元素和各次实际体验，形成一份私人指南。","organize","舞台地图"),
 c("用原创拼贴记录所有真实感受",0,4,"MUSE",["art","fashion"],"那些色彩和触感成为你的视觉语言，而非单纯的照片堆砌。","creative"),
 c("再次认真听一遍曾经的现场曲目",0,2,"SOUL",["vocal","ballad"],"你享受熟悉的前奏，也珍惜现在安静的生活。","playlist")])}
 return base;
}
function getScene(run:Run,step:number,s:Snapshot):Scene{const base=variant(run,step,s,scenes[step]);return {title:base.title,place:base.place,body:interpolate(base.body,run,step,s),choices:base.choices.map(o=>({...o,label:interpolate(o.label,run,step,s),result:interpolate(o.result,run,step,s)}))}}
export function simulate(run:Run){const i=identity(run),s:Snapshot={budget:i.budget,reserve:0,spent:0,hours:0,codes:blankCodes(),tags:{},marks:{},items:[],log:[]};let current:Scene|null=null;
 for(let step=0;step<TOTAL;step++){
  s.budget+=allowance(run,step);
  if(step===13||step===30){s.budget+=s.reserve;s.reserve=0}
  const scene=getScene(run,step,s),index=run.choices[step];
  if(index===undefined){current=scene;break}
  const o=scene.choices[index];if(!o||o.cost>s.budget||o.hours>hoursAt(run,step)){current=scene;break}
  s.budget-=o.cost;if(o.mark==="save")s.reserve+=o.cost;else s.spent+=o.cost;s.hours+=o.hours;s.codes[o.code]++;o.tags.forEach(t=>s.tags[t]=(s.tags[t]||0)+1);if(o.mark)s.marks[o.mark]=(s.marks[o.mark]||0)+1;if(o.item)s.items.push(o.item);
  s.log.push({scene,choice:o,year:i.year+Math.floor(step/4),season:seasons[step%4],result:o.result,budget:s.budget,hours:o.hours});
 }
 return {...s,current,done:s.log.length===TOTAL};
}
export const endings:Record<Code,{name:string;meaning:string;advice:string}>={
 LIVE:{name:"星海见证者",meaning:"你用亲自体验的方式理解热爱。灯光、听见现场声音、为演出提前准备的路途，组成这段故事最鲜明的记忆。你慢慢学会把追星放入真实的日程，而不是让每一次机会支配生活。",advice:"下一次选择现场，不妨把真正喜欢的曲目、时间、交通与生活预算放在同一张计划表里。"},
 MUSE:{name:"幕后造梦者",meaning:"你不只是观看作品，更喜欢理解它如何被创造出来。原创排版、视觉笔记、手工设计或独立项目，让喜欢变成你自己的审美与表达；热爱不只停留在收藏和观看。",advice:"继续留下能说明自己贡献的创作记录，尊重素材授权，同时允许一部分作品只为自己而做。"},
 CHILL:{name:"音乐旅行家",meaning:"你最珍惜作品在不同生活场景里的陪伴。耳机中熟悉的旋律与偶然发现的新声音都可以留下，不需要完成所有资讯和打卡。你给自己的兴趣保留了足够大的空间。",advice:"给新歌和旧歌都留一个位置，比起追逐所有动态，用真正喜欢的作品陪伴生活。"},
 MOMO:{name:"同频收藏家",meaning:"你习惯把心动凝结成具体的东西：纸张、照片、收藏册，或者纪念日的一点颜色。你的记录拥有清楚的日期和温度，每件物品的意义来自自己的体验，而不是价格或数量。",advice:"继续精选真正有意义的纪念物，对随机重复消费保持清醒，也可以用数字档案保存回忆。"},
 DATA:{name:"社群连接者",meaning:"你容易在繁杂信息里找到清楚的路径，也愿意把自己的条理分享给同好。指南、分工、计划和信息核验让活动更舒服，你能从协作与完成一个真实项目中感到满足。",advice:"在合作开始前确定职责、预算和边界，不让所有任务落到自己身上。"},
 RADAR:{name:"宝藏发掘者",meaning:"新鲜的音乐、跨市场的声音与来自不同朋友的推荐，让你的故事不断扩展。你把兴趣变成探索，而不是只依据热度或固定身份来决定喜欢谁。",advice:"为发现新作品留出时间，同时不用追逐每一条资讯；真正打动你的东西可以慢下来认识。"},
 SOUL:{name:"温柔守望者",meaning:"你看重作品在普通时刻的陪伴，也在意与人相处时的温度。对你而言，喜欢可以很长久，也可以安静而不必证明；陪伴的是自己的真实生活。",advice:"照顾自己与朋友的节奏，保持艺人与粉丝之间的边界，让熟悉的歌成为独立生活的支撑。"},
 LOVE:{name:"自由漫游者",meaning:"你习惯从作品的情绪、故事和意象中看见自己的生活。你允许兴趣变化，不要求自己符合他人的标准；许多选择都是在寻找能表达当下心情的东西。",advice:"把作品带给你的情感写进个人日记，清楚区分作品表达、虚构想象与现实人物关系。"}
};
export function resultFor(run:Run){const s=simulate(run);const opportunities=blankCodes();s.log.forEach(entry=>{new Set(entry.scene.choices.map(c=>c.code)).forEach(code=>opportunities[code]++)});const affinity=(code:Code)=>s.codes[code]/(opportunities[code]+4);const ranked=personalities.slice().sort((a,b)=>affinity(b.code)-affinity(a.code)||s.codes[b.code]-s.codes[a.code]);const main=ranked[0];const secondary=ranked[1];const n=Math.max(1,s.log.length);
 const m=s.marks,score=(...codes:Code[])=>codes.reduce((x,k)=>x+s.codes[k],0);
 const chart=[score("LIVE")+(m.attend||0)*.8,score("CHILL","RADAR")*.7+(m.explore||0)*.5,score("SOUL","LOVE")*.8+(m.story||0)*.4,score("MUSE","MOMO")*.8+(m.creative||0)*.5,score("DATA","RADAR")*.6+(m.friend||0)*.7,score("CHILL","SOUL")*.5+(m.balance||0)*.9];
 const chartValues=chart.map(v=>Math.round(Math.min(100,v/n*180)));
 const taste=(Object.entries(s.tags) as [Tag,number][]).sort((a,b)=>b[1]-a[1]).slice(0,5);
 const rank=(region:Region)=>artists.filter(a=>a.region===region).map((a,i)=>({a,weight:a.tags.reduce((v,t)=>v+(s.tags[t]||0),0),i})).sort((a,b)=>b.weight-a.weight||a.i-b.i).slice(0,15);
 return {s,main,secondary,ending:endings[main.code],chartValues,taste,rank,n,affinity};
}
export function validRun(value:unknown,complete=false):value is Run{if(!value||typeof value!=="object")return false;const r=value as Run,s=r.setup;if(!Number.isSafeInteger(r.seed)||r.seed<0||r.seed>2147483647||!s||![...cityNames,"随机"].includes(s.city)||![...stages,"随机"].includes(s.stage)||![...periods,0].includes(s.year)||![...regions,"随机"].includes(s.market)||!Array.isArray(r.choices)||r.choices.length>TOTAL||!r.choices.every(x=>Number.isInteger(x)&&x>=0&&x<4)||(complete&&r.choices.length!==TOTAL))return false;return simulate(r).log.length===r.choices.length}
export function validJournal(value:unknown):value is Journal{if(!value||typeof value!=="object")return false;const j=value as Journal;return (j.run===null||validRun(j.run))&&Array.isArray(j.archives)&&j.archives.length<=10&&j.archives.every(a=>a&&Number.isSafeInteger(a.endedAt)&&a.endedAt>0&&validRun(a.run,true))}
export {regions,tagNames};
