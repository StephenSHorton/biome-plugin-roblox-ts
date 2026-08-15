// @ts-nocheck
class A { get prop() { return 1; } }
class B { set prop(value: number) {} }
const obj = {
	get value() { return this._value; },
	set value(v) { this._value = v; }
};
class C { static get staticProp() { return 2; } }
