// @ts-nocheck
type MyTuple = [string, number];
interface SomethingElse { foo: string; }
type NotLuaTuple = { LuaTuple: string };
declare function externalFn(): LuaTuple<[string, boolean]>;
declare class ExternalClass {
	method(): LuaTuple<[number, string]>;
}
