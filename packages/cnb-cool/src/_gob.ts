import { gm_name } from "./__info";
import { _curUrl, _log, fnElChange } from "./_base";

// 组织
export interface OrgItem {
  id: string
  name: string
  desc: string
  avatar: string
  url: string
}

// 访问历史记录
export interface HisItem {
  path: string
  type: "repo" | "issue"
  t?: number
  title?: string
}

type GobValue = OrgItem[] | HisItem[] | string[] | boolean;

interface GobInfoItem {
  value: GobValue
  persist: boolean
}

// localStorage 封装
const lsObj = {
  setItem(key: string, value: unknown): void {
    localStorage.setItem(key, JSON.stringify(value));
  },
  getItem<T>(key: string, def: T): T {
    const item = localStorage.getItem(key);
    if (item) {
      return JSON.parse(item) as T;
    }
    return def;
  },
};

// 数据读写封装
const gobInfo: Record<string, GobInfoItem> = {
  // key: [默认值, 是否记录至 ls]
  // 已加入的组织列表
  orgList: { value: [] as OrgItem[], persist: true },
  // 最近访问的仓库 / issue
  hisList: { value: [] as HisItem[], persist: true },
  // 历史中固定显示的路径
  hisPins: { value: [] as string[], persist: true },
  // Issue 时间线中隐藏非评论事件
  bolHideIssueEvents: { value: false, persist: true },
};

class Gob {
  readonly _lsKey = `${gm_name}_data`;
  private readonly _arrElChange: Array<() => void> = [];
  _bolLoaded = false;
  data: Record<string, GobValue> = {};
  declare orgList: OrgItem[];
  declare hisList: HisItem[];
  declare hisPins: string[];
  declare bolHideIssueEvents: boolean;

  get curUrl(): string {
    return _curUrl();
  }

  // 初始
  init(): this {
    // 根据 gobInfo 设置 gob 属性
    for (const [key, item] of Object.entries(gobInfo)) {
      this.data[key] = item.value;
      Object.defineProperty(this, key, {
        // value: item.value,
        // writable: true,
        get: () => this.data[key],
        set: (value: GobValue) => {
          this.data[key] = value;
        },
      });
    }
    let intTimer = 0;
    fnElChange(document.body, () => {
      clearTimeout(intTimer);
      intTimer = setTimeout(() => {
        this._arrElChange.forEach(fn => queueMicrotask(fn));
      }, 500);
    });
    return this;
  }

  fnElChange(fn: () => void): void {
    this._arrElChange.push(fn);
  }

  // 读取
  load(): void {
    if (this._bolLoaded) {
      return;
    }
    const lsData = lsObj.getItem<Record<string, GobValue>>(this._lsKey, this.data);
    _log("[log]gob.load()", lsData);
    for (const [key, value] of Object.entries(lsData)) {
      this.data[key] = value;
    }
    this._bolLoaded = true;
  }

  // 保存
  save(): void {
    const lsData: Record<string, GobValue> = {};
    for (const [key, item] of Object.entries(gobInfo)) {
      if (item.persist) {
        lsData[key] = this.data[key];
      }
    }
    _log("[log]gob.save()", lsData);
    lsObj.setItem(this._lsKey, lsData);
  }
}

// 初始化
const gob = new Gob().init();
gob.load();

export {
  gob,
  lsObj,
};
