// @ts-nocheck
const g = globalThis;
print(globalThis.document);
function MyConstructor() {}
const p = MyConstructor.prototype;
const regex = /abc/;
const regex2 = /abc/gi;
const [a, ...b] = [1, 2, 3];
const { x, ...y } = { x: 1, y: 2 };
loop1: for (let i = 0; i < 5; i++) {
	if (i === 1) {
		continue loop1;
	}
}
