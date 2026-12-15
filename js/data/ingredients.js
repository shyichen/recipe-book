// 常用食材 / 调料库。格式：名称|拼音(空格分音节)|默认单位|图标(可选)
export const CATEGORIES = [
  { key: 'season', name: '调料', emoji: '🧂' },
  { key: 'oil', name: '油', emoji: '🫗' },
  { key: 'aromatic', name: '葱姜蒜', emoji: '🧄' },
  { key: 'veg', name: '蔬菜', emoji: '🥬' },
  { key: 'mushroom', name: '菌菇', emoji: '🍄' },
  { key: 'meat', name: '肉禽', emoji: '🥩' },
  { key: 'sea', name: '水产', emoji: '🐟' },
  { key: 'egg', name: '蛋奶豆', emoji: '🥚' },
  { key: 'staple', name: '主食干货', emoji: '🍚' },
  { key: 'fruit', name: '水果', emoji: '🍎' },
  { key: 'other', name: '其他', emoji: '📦' },
];

// 属于“调料”一栏的分类（其余算“食材”）
export const SEASON_CATS = new Set(['season', 'oil', 'aromatic']);

// 单位：口语化的排前面
export const UNITS = ['少许', '适量', '勺', '小勺', '个', '根', '片', '瓣', '块', '把', '颗', '朵', '只', '条', '碗', '杯', '罐', '段', '张', '节', '克', '毫升', '斤'];
export const NO_QTY_UNITS = new Set(['少许', '适量']);

const RAW = {
  season: `盐|yan|少许|🧂, 白糖|bai tang|小勺, 冰糖|bing tang|块, 生抽|sheng chou|勺, 老抽|lao chou|小勺, 蚝油|hao you|勺,
    香醋|xiang cu|勺, 陈醋|chen cu|勺, 白醋|bai cu|勺, 料酒|liao jiu|勺, 鸡精|ji jing|少许, 淀粉|dian fen|勺,
    豆瓣酱|dou ban jiang|勺, 甜面酱|tian mian jiang|勺, 黄豆酱|huang dou jiang|勺, 番茄酱|fan qie jiang|勺|🍅,
    胡椒粉|hu jiao fen|少许, 花椒|hua jiao|少许, 花椒粉|hua jiao fen|少许, 干辣椒|gan la jiao|个|🌶️, 辣椒面|la jiao mian|少许|🌶️,
    八角|ba jiao|个|⭐, 桂皮|gui pi|块, 香叶|xiang ye|片|🍃, 五香粉|wu xiang fen|少许, 孜然|zi ran|少许, 白芝麻|bai zhi ma|少许,
    蒸鱼豉油|zheng yu chi you|勺, 豆豉|dou chi|勺, 腐乳|fu ru|块, 火锅底料|huo guo di liao|块, 咖喱块|ka li kuai|块|🍛`,
  oil: `食用油|shi yong you|勺|🫗, 香油|xiang you|小勺, 辣椒油|la jiao you|勺|🌶️, 花椒油|hua jiao you|小勺, 猪油|zhu you|勺, 黄油|huang you|块|🧈, 橄榄油|gan lan you|勺|🫒`,
  aromatic: `葱|cong|根, 小葱|xiao cong|根, 大葱|da cong|段, 姜|jiang|片|🫚, 蒜|suan|瓣|🧄, 香菜|xiang cai|根|🌿, 小米辣|xiao mi la|个|🌶️`,
  veg: `番茄|fan qie|个|🍅, 洋葱|yang cong|个|🧅, 土豆|tu dou|个|🥔, 青椒|qing jiao|个|🫑, 尖椒|jian jiao|个|🫑, 红椒|hong jiao|个|🫑, 茄子|qie zi|根|🍆,
    黄瓜|huang gua|根|🥒, 胡萝卜|hu luo bo|根|🥕, 白萝卜|bai luo bo|根, 白菜|bai cai|颗|🥬, 包菜|bao cai|颗|🥬, 生菜|sheng cai|颗|🥬,
    菠菜|bo cai|把|🥬, 油麦菜|you mai cai|把|🥬, 西兰花|xi lan hua|颗|🥦, 四季豆|si ji dou|克, 豆角|dou jiao|克, 冬瓜|dong gua|块,
    丝瓜|si gua|根, 南瓜|nan gua|块|🎃, 韭菜|jiu cai|把, 芹菜|qin cai|根, 莴笋|wo sun|根, 玉米|yu mi|根|🌽, 豆芽|dou ya|把,
    山药|shan yao|根, 莲藕|lian ou|节, 竹笋|zhu sun|根, 秋葵|qiu kui|根`,
  mushroom: `香菇|xiang gu|朵|🍄, 金针菇|jin zhen gu|把|🍄, 杏鲍菇|xing bao gu|根|🍄, 平菇|ping gu|把|🍄, 木耳|mu er|把`,
  meat: `猪肉|zhu rou|克|🥩, 五花肉|wu hua rou|克|🥓, 里脊肉|li ji rou|克|🥩, 肉末|rou mo|克, 排骨|pai gu|克|🍖, 鸡胸肉|ji xiong rou|块|🍗,
    鸡腿|ji tui|个|🍗, 鸡翅|ji chi|个|🍗, 鸡块|ji kuai|克|🍗, 牛肉|niu rou|克|🥩, 牛腩|niu nan|克|🥩, 羊肉|yang rou|克|🥩, 鸭肉|ya rou|克, 培根|pei gen|片|🥓, 火腿肠|huo tui chang|根|🌭`,
  sea: `鲈鱼|lu yu|条|🐟, 草鱼|cao yu|条|🐟, 鲫鱼|ji yu|条|🐟, 虾|xia|克|🦐, 大虾|da xia|只|🦐, 虾皮|xia pi|少许, 紫菜|zi cai|片, 海带|hai dai|克, 鱿鱼|you yu|只|🦑`,
  egg: `鸡蛋|ji dan|个|🥚, 皮蛋|pi dan|个, 嫩豆腐|nen dou fu|块, 老豆腐|lao dou fu|块, 豆腐|dou fu|块, 豆腐皮|dou fu pi|张, 腐竹|fu zhu|把, 牛奶|niu nai|毫升|🥛, 奶酪|nai lao|片|🧀`,
  staple: `米饭|mi fan|碗|🍚, 大米|da mi|杯|🍚, 面条|mian tiao|把|🍜, 面粉|mian fen|克, 馒头|man tou|个, 粉丝|fen si|把, 年糕|nian gao|条, 饺子皮|jiao zi pi|张|🥟,
    花生米|hua sheng mi|把|🥜, 红枣|hong zao|颗, 枸杞|gou qi|少许, 可乐|ke le|罐|🥤, 啤酒|pi jiu|罐|🍺`,
  fruit: `苹果|ping guo|个|🍎, 香蕉|xiang jiao|根|🍌, 橙子|cheng zi|个|🍊, 柠檬|ning meng|个|🍋, 梨|li|个|🍐, 葡萄|pu tao|串|🍇,
    西瓜|xi gua|块|🍉, 草莓|cao mei|颗|🍓, 猕猴桃|mi hou tao|个|🥝, 芒果|mang guo|个|🥭, 菠萝|bo luo|块|🍍, 桃子|tao zi|个|🍑`,
  other: `清水|qing shui|碗|💧, 开水|kai shui|碗|💧, 温开水|wen kai shui|碗|💧, 高汤|gao tang|碗`,
};

function parse() {
  const list = [];
  for (const [cat, text] of Object.entries(RAW)) {
    for (const part of text.split(',')) {
      const s = part.trim();
      if (!s) continue;
      const [name, py, unit, emoji] = s.split('|').map((x) => (x || '').trim());
      const syl = py.split(/\s+/).filter(Boolean);
      list.push({ name, cat, unit: unit || '适量', emoji: emoji || '', py: syl.join(''), ini: syl.map((x) => x[0]).join('') });
    }
  }
  return list;
}

export const CATALOG = parse();
