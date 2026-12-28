// Public catalogue. Only coarse regions, years, and reviewed WebP identifiers belong here.
const countries = {
  AUS: ['Australia', '澳大利亚'], CHN: ['China', '中国'],
  JPN: ['Japan', '日本'], USA: ['United States', '美国']
};
const regions = {
  victoria: ['AUS','Victoria','维多利亚州'], nsw: ['AUS','New South Wales','新南威尔士州'],
  queensland: ['AUS','Queensland','昆士兰州'], australia: ['AUS','',''],
  beijing: ['CHN','Beijing','北京'], fujian: ['CHN','Fujian','福建'], jiangsu: ['CHN','Jiangsu','江苏'],
  hokkaido: ['JPN','Hokkaido','北海道'],
  ny: ['USA','New York State','纽约州'], colorado: ['USA','Colorado','科罗拉多州']
};
const subjects = {
  water: ['Waterline','水际'], winter: ['Winter','冬日'], people: ['In passing','过客'],
  city: ['City lines','城市线条'], trams: ['Trams','电车'], rail: ['On rails','轨道'],
  cars: ['Cars','汽车'], parks: ['Parks','公园'], museums: ['Museums & exhibitions','博物馆与展览']
};

function photo(id, region, year, tags, en, zh) {
  return { id, region, country: regions[region][0], year, tags: tags.split(' '), note: [en, zh] };
}

const works = [
  photo('snowline','hokkaido',2025,'water winter','Between the snow and the clouds, a strip of sea the colour of the door.','积雪和云之间，露出一线海。小屋的门也是这抹蓝。'),
  photo('limestone','victoria',2023,'water','Each headland is a little paler than the one before it.','海岬一重叠一重，越远，岩壁的红色越淡。'),
  photo('drift','hokkaido',2025,'water winter','Snow on one side of the rocks, white surf on the other.','岩石的一边是雪，另一边是白色的浪。'),
  photo('islet','fujian',2024,'water','Two figures at the end of the rocks, a small island and a much larger cloud.','礁石尽头站着两个人。小岛上方，浮着一朵比岛大得多的云。'),
  photo('crossing','beijing',2023,'water parks','Two yellow boats meet halfway across the lake.','两条黄船在湖心交错，远处的石桥藏在柳树里。'),
  photo('willows','beijing',2023,'water parks','A gap in the willows just wide enough for a roof across the lake.','两帘柳枝之间，刚好容得下对岸的屋顶。'),
  photo('wheel','victoria',2024,'water city','The curve of the wheel repeats on every balcony by the harbour.','摩天轮的弧线，在港边每一层阳台上重现。'),
  photo('truss','ny',2026,'water city','For an instant, the bridge frames the whole bend of the river.','钢梁从眼前掠过，河湾恰好落在框里。'),
  photo('sails','nsw',2025,'water city','A single sail slips past the shells of the opera house.','歌剧院的帆影前，驶过一艘小帆船。'),
  photo('afterglow','nsw',2025,'water','The last light fits under the arch of the bridge.','天边最后一点亮色，留在了桥拱下。'),
  photo('reflections','ny',2026,'water city','A row of windows on the far bank breaks into ribbons on the river.','对岸一排排亮起的窗，在河面上散成一条条光带。'),
  photo('footpath','victoria',2024,'water parks','A lit path traces the edge of the bay all the way to the skyline.','路灯沿着海湾排开，一直延伸到天际线。'),

  photo('curve','hokkaido',2025,'rail winter','A train rounds the bend, lifting a low cloud of snow.','列车驶过弯道，车底扬起一层薄雪。'),
  photo('tram-stop','victoria',2024,'people trams','Two people lean close on the platform, a green tram just behind them.','站台上，两个人靠得很近。身后是一辆绿色电车。'),
  photo('walk','hokkaido',2025,'people winter','A dark coat gives the long white road a sense of scale.','雪路中央的一件深色大衣，让人看出了这条路有多长。'),
  photo('beacon','hokkaido',2025,'winter water','The red stripes of a little lighthouse are the only colour on the snowy headland.','海岬一片白，只有小灯塔上那几道红。'),
  photo('side-by-side','hokkaido',2025,'winter people','One coat white, the other dark. Two figures walk arm in arm down the snowy hill.','一件白衣，一件深色。两个人挽着手，沿雪路慢慢走下坡。'),
  photo('cables','hokkaido',2025,'winter','The cables disappear into mist before they reach the next tower.','还看不到下一座塔，缆线就隐进了雾里。'),
  photo('thaw','hokkaido',2025,'winter','A blue river threads its way under a dark bridge.','一线蓝色的河水穿过雪林，从桥下绕出来。'),
  photo('gate','hokkaido',2025,'winter','Snow rests on the gate and on each stone lantern down the path.','鸟居和两侧的石灯笼，顶上都积了一层雪。'),
  photo('ridge','colorado',2026,'winter','From the snowbank, the tallest pine just clears the ridge.','从雪坡望去，最高的一棵松树刚好探出山脊。'),
  photo('buds','jiangsu',2024,'winter parks','A handful of yellow blossoms against the pale garden wall.','浅色的园墙前，枝上有几朵蜡梅开了。'),

  photo('hilltop','victoria',2024,'people parks','Six silhouettes keep their places as the sky goes dark.','天渐渐暗了，坡顶还留着六个剪影。'),
  photo('duet','hokkaido',2025,'people water winter','Two people by the rail, two bronze figures facing the water.','栏杆边两个人低着头，旁边的雕像望向海面。'),
  photo('bench','beijing',2023,'people parks','A patch of afternoon sun reaches the far end of the bench.','午后的阳光照到了长椅的另一头。'),
  photo('lane','beijing',2023,'people','A man with a cane walks beside a long grey wall.','灰墙边，一位拄着手杖的老人走过胡同。'),
  photo('railing','victoria',2023,'people','One blue shirt in a landscape of low scrub and grey sky.','低矮的灌木和灰白的天空之间，有一件蓝上衣。'),
  photo('cyclist','victoria',2024,'people','A cyclist leans into the last stretch of sunlight.','骑车人俯下身，穿过路面最后一段阳光。'),
  photo('viewfinder','australia',2025,'people','A photographer finds a gap in the wire fence.','隔着铁丝网，摄影的人也成了画中人。'),
  photo('lookout','queensland',2025,'people','A hat brim cuts into the skyline.','帽檐在天际线上留下一道弧线。'),
  photo('sunset','victoria',2024,'people city','The sun drops between two towers and two people watching.','太阳落在两栋楼之间，也落在两个看日落的人之间。'),

  photo('eaves','beijing',2024,'city','Three rings of blue tiles rise into a blue sky.','三层蓝瓦，一层比一层更接近天空的颜色。'),
  photo('contours','beijing',2024,'city','Bands of light follow the curves of two towers.','两座楼之间，灯带沿着外墙转弯。'),
  photo('clearing','queensland',2025,'city parks','The city appears through a clearing in the trees.','树丛让开一小片，露出远处的城市。'),
  photo('windows','ny',2026,'city','One bright circle above a grid of windows at dusk.','暮色里，方格状的窗上方亮起一轮圆光。'),
  photo('station','victoria',2023,'city rail','Headlights draw a white line across the station façade.','车灯从车站前划过，留下一条白线。'),
  photo('platform','ny',2025,'rail','The headlights of a subway train round the platform curve.','站台尽头，一对车灯从弯道转了出来。'),
  photo('tracks','hokkaido',2025,'rail winter','Snow fills the space between the rails of a quiet station.','安静的站台旁，雪填满了两条钢轨之间的空隙。'),
  photo('wharf','victoria',2024,'rail water','Two rails run along the quay beneath the bridge.','桥下，两条轨道沿着码头伸向远处。'),
  photo('signal','victoria',2023,'trams rail','A green tram at a red light outside the station.','站前的红灯下，一辆绿色电车停在轨道上。'),
  photo('tram','hokkaido',2025,'trams rail winter','A blue tram on a street almost erased by snow.','雪盖住了路面，蓝色电车沿街驶过。'),
  photo('nightbus','victoria',2024,'trams rail','Through the front window, a second tram comes into view.','透过前窗，另一辆电车迎面开来。'),
  photo('taxi','ny',2026,'cars city','A yellow taxi streaks past a line of people standing still by the river.','河边的人群静静站着，黄色出租车从眼前一闪而过。'),
  photo('yellow','victoria',2024,'cars city trams','A yellow bag, a yellow taxi and a green tram at the next crossing.','一个黄色手提袋，一辆黄色出租车，再远一个路口是绿色电车。'),
  photo('speed','victoria',2024,'cars','A flash of red through the mesh beside the track.','隔着赛道边的防护网，红色赛车一闪而过。'),
  photo('chicane','victoria',2024,'cars','A single car at the far end of a long fenced straight.','两排护栏之间，直道尽头出现了一辆赛车。'),
  photo('lotus','beijing',2023,'parks','Pink lotus flowers barely clear a sea of leaves.','荷叶连成一片，粉色的花刚刚探出头。'),
  photo('meadow','victoria',2024,'parks','An empty picnic table in a clearing between the trees.','从枝叶间望过去，草地中央有一张空野餐桌。'),

  photo('easels','victoria',2024,'museums','Two empty easels and a painter at work beyond them.','越过两张空画架，能看见一个人正背对着镜头画画。'),
  photo('gallery','victoria',2024,'museums','Light spills from the cases onto the floor of the Leonardo exhibition.','达芬奇展厅里，展柜的光一直铺到脚边。'),
  photo('projection','victoria',2024,'museums','Visitors lie beneath the giant pages of a projected notebook.','观众躺在地上，身后的墙变成了摊开的手稿。'),
  photo('exterior','beijing',2024,'museums','Through the glass, a painting stretches along the opposite wall.','隔着一排玻璃窗，能看见对面墙上的一幅长画。'),
  photo('locomotive','beijing',2023,'museums rail','An old steam locomotive stands on a short piece of track.','一小段铁轨上，停着一辆老蒸汽机车。')
];

if (typeof module !== 'undefined') module.exports = { works, subjects, countries, regions };
