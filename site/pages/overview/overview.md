## Overview {#points}

### Merge settings with defaults {#combine}

Say you want to change the log level and keep the rest of your settings. With `mixin`, you get a new settings object with just that change. Your defaults stay the same.

### Copy nested data {#copy}

If you copy an order with `clone`, you can change the quantity of tea in the copy and leave the original order alone. You get separate copies of dates and regular expressions too.

### Find the path to each value {#visit-every-value}

With `iterate`, you get each leaf value along with the keys and array indexes that lead to it. In the example, the path to `error.log` prints as `log.files.1`.

### Check a value's type {#name-the-type}

You can use `getType` to tell `null`, an array and a date apart. It also tells you whether a number is an integer.

### Why doublescore has just 10 functions {#small-on-purpose}

You could use underscore every day and still use only a few of its more than 100 functions. We kept doublescore small on purpose. We're aiming for the 1% of things you use 99% of the time.

If you want everything underscore or async has to offer, use that library. We didn't build doublescore to replace either one, and we don't claim it's more complete or more robust.
