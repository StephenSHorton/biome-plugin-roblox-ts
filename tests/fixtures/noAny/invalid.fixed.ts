// @ts-nocheck
const x: unknown = 1;
let y: unknown;
function foo(param: unknown) {}
function bar(): unknown {}
type MyAny = unknown;
interface I { prop: unknown; method(p: unknown): unknown; }
class C { prop: unknown; method(p: unknown): unknown { return p; } }
const arr: Array<unknown> = [];
const x2 = {} as unknown;
