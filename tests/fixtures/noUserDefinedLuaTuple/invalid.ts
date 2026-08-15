// @ts-nocheck
type X = LuaTuple<[string, number]>;
function foo(): LuaTuple<[number, string]> {}
let t: LuaTuple<[boolean]>;
class C { prop: LuaTuple<[number]>; }
const x = $tuple(1, "hello");
const y = $tuple();
