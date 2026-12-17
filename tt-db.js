/* Connects a card page to Supabase. It gives the page the same save-and-load calls it used inside Claude. */
(function () {
  var C = window.TT_CONFIG, scope = window.TT_SCOPE;
  var sb = window.TT_SB || window.supabase.createClient(C.url, C.key, { auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: false, flowType: 'implicit' } });
  var subs = new Set();
  function poll() { subs.forEach(function (f) { f(); }); }
  setInterval(poll, 15000);
  document.addEventListener('visibilitychange', function () { if (!document.hidden) poll(); });
  function doc(path) {
    var p = path.split('/'), coll = p[0], id = p[1];
    return {
      set: async function (data) {
        var r = await sb.from('tt_docs').upsert({ scope: scope, coll: coll, id: id, data: data, updated_at: new Date().toISOString() });
        if (r.error) throw r.error;
      },
      delete: async function () {
        var r = await sb.from('tt_docs').delete().match({ scope: scope, coll: coll, id: id });
        if (r.error) throw r.error;
      },
      onSnapshot: function (cb, err) {
        var last = null;
        var f = async function () {
          var r = await sb.from('tt_docs').select('data').match({ scope: scope, coll: coll, id: id }).maybeSingle();
          if (r.error) { if (err) err(r.error); return; }
          var s = JSON.stringify(r.data); if (s === last) return; last = s;
          var d = r.data;
          cb({ exists: !!d, data: function () { return d ? d.data : undefined; }, metadata: { fromCache: false } });
        };
        subs.add(f); f(); return function () { subs.delete(f); };
      }
    };
  }
  function collection(coll) {
    return {
      onSnapshot: function (cb, err) {
        var last = null;
        var f = async function () {
          var r = await sb.from('tt_docs').select('id,data').match({ scope: scope, coll: coll }).order('id');
          if (r.error) { if (err) err(r.error); return; }
          var s = JSON.stringify(r.data); if (s === last) return; last = s;
          cb({ docs: r.data.map(function (x) { return { id: x.id, data: function () { return x.data; } }; }), metadata: { fromCache: false } });
        };
        subs.add(f); f(); return function () { subs.delete(f); };
      }
    };
  }
  var api = { doc: doc, collection: collection };
  var ready = (async function () {
    var s = (await sb.auth.getSession()).data.session;
    if (!s) return null;
    var me = (s.user.email || '').toLowerCase();
    var a = await sb.from('tt_admins').select('email').eq('email', me);
    var o = await sb.from('tt_owners').select('email').eq('scope', scope).eq('email', me);
    window.TT_CAN_WRITE = !!((a.data && a.data.length) || (o.data && o.data.length));
    return api;
  })();
  window.claude = { use: function (n) { return n === 'db' ? ready : Promise.resolve(null); } };
})();
