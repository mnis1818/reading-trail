/* ---------------- stretch phonics (unlocked one at a time by Grow with her) ---------------- */
const STRETCH_GROUPS = {
  oo:   {label:"oo (moon, book)", real:"m.oo.n s.p.oo.n r.oo.f b.oo.k l.oo.k f.oo.t g.oo.d h.oo.k z.oo s.t.oo.l b.r.oo.m c.oo.k", silly:"f.oo.m j.oo.b n.oo.t s.k.oo.p"},
  ou:   {label:"ou, ow (cloud, cow)", real:"c.l.ou.d sh.ou.t m.ou.th f.ou.n.d r.ou.n.d c.ow d.ow.n t.ow.n c.r.ow.n h.ow.l", silly:"b.ou.f t.ow.p g.ou.n.k"},
  oi:   {label:"oi, oy (coin, boy)", real:"c.oi.n s.oi.l j.oi.n p.oi.n.t b.oy t.oy j.oy f.oi.l", silly:"v.oi.p g.oy m.oi.t"},
  aw:   {label:"aw, au (saw, haul)", real:"s.aw p.aw c.l.aw d.r.aw l.aw.n h.au.l y.aw.n c.r.aw.l", silly:"b.aw.k j.au.d"},
  y:    {label:"y as in sky and funny", real:"f.l.y c.r.y s.k.y s.p.y f.u.n|n.y s.u.n|n.y c.a.n|d.y h.a.p|p.y", silly:"z.l.y b.u.m|p.y"},
  kn:   {label:"kn, wr (knot, wrap)", real:"kn.o.t kn.o.b kn.o.ck kn.ee wr.a.p wr.i.s.t wr.e.n wr.o.ng", silly:"kn.i.p wr.o.g"},
  tch:  {label:"tch, dge (catch, badge)", real:"c.a.tch m.a.tch f.e.tch p.a.tch b.a.dge l.e.dge f.u.dge j.u.dge", silly:"z.i.tch v.o.dge"},
  soft: {label:"soft c and g (face, gem)", real:"f.a.c._e r.a.c._e r.i.c._e c.e.n.t g.e.m p.a.g._e c.a.g._e s.t.a.g._e", silly:"z.a.c._e n.a.g._e"}
};
const STRETCH_ORDER = Object.keys(STRETCH_GROUPS);
Object.assign(GROUPS, STRETCH_GROUPS);

