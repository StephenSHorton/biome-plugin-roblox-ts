// @ts-nocheck
task.wait();
task.delay(() => {});
task.spawn(() => {});
const a = task.wait();
foo();
task.wait();
bar();
