// @ts-nocheck
let a = undefined;
if (foo === undefined) {}
const obj = { value: undefined };
function foo(x: number | undefined) {
	return x === undefined ? 0 : x;
}
