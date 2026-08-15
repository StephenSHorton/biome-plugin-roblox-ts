// @ts-nocheck
const obj = { a: 1, b: 2 };
for (const key of Object.keys(obj)) {
	print(key);
}
const arr = [1, 2, 3];
for (const value of arr) {
	print(value);
}
arr.forEach((value) => {
	print(value);
});
for (let i = 0; i < 5; i++) {
	print(i);
}
