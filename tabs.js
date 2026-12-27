// เกมเปิดอยู่หลายที่พร้อมกันได้ (แท็บที่ค้างไว้ ไอคอนหน้าโฮม) แต่ละที่ถือเซฟชุดที่โหลดตอนเปิดไว้ในหน่วยความจำ
// ถ้าที่เก่าเขียนเซฟทีหลัง ของที่ซื้อจากอีกที่จะหาย (ผู้เล่นแจ้ง 24 ธ.ค. 2026)
// จึงจดไว้ทุกครั้งที่ที่ไหนเขียนเซฟลงเครื่อง ที่อื่นที่ยังเปิดอยู่รู้ทันทีว่าของตัวเองเก่าแล้ว:
// ห้ามเขียนทับ และโหลดหน้าใหม่ตอนผู้เล่นกลับมาดู จะได้เห็นของล่าสุด
// ต้องโหลดก่อน index.js (เกมเขียนเซฟผ่าน IndexedDB ชื่อ /userfs)
(() => {
  const KEY = "tiny-exotics-wrote";
  const me = Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
  let count = 0;
  let stale = false;

  addEventListener("storage", (event) => {
    if (event.key === KEY && event.newValue && !event.newValue.startsWith(me + ":")) stale = true;
  });
  document.addEventListener("visibilitychange", () => {
    if (stale && !document.hidden) location.reload();
  });

  // บอกที่อื่นว่าของตัวเองเก่าแล้ว
  const mark = () => { try { localStorage.setItem(KEY, me + ":" + ++count); } catch (e) {} };

  const ours = (store) => {
    try { return store.transaction.db.name === "/userfs"; } catch (e) { return false; }
  };
  // ที่เก่าแล้วยกเลิกการเขียนทั้งชุด เกมจะไม่พังแค่บันทึกไม่ลง
  const guard = (name) => {
    const original = IDBObjectStore.prototype[name];
    if (!original) return;
    IDBObjectStore.prototype[name] = function (...args) {
      if (ours(this)) {
        if (stale) {
          try { this.transaction.abort(); } catch (e) {}
          if (!document.hidden) location.reload();
          throw new DOMException("ข้อมูลในแท็บนี้เก่าแล้ว", "AbortError");
        }
        mark();
      }
      return original.apply(this, args);
    };
  };
  guard("put");
  guard("delete");
  window.tabGuard = { stale: () => stale, mark };
})();
