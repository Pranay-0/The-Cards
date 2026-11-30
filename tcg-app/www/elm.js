(function(scope){
'use strict';

function F(arity, fun, wrapper) {
  wrapper.a = arity;
  wrapper.f = fun;
  return wrapper;
}

function F2(fun) {
  return F(2, fun, function(a) { return function(b) { return fun(a,b); }; })
}
function F3(fun) {
  return F(3, fun, function(a) {
    return function(b) { return function(c) { return fun(a, b, c); }; };
  });
}
function F4(fun) {
  return F(4, fun, function(a) { return function(b) { return function(c) {
    return function(d) { return fun(a, b, c, d); }; }; };
  });
}
function F5(fun) {
  return F(5, fun, function(a) { return function(b) { return function(c) {
    return function(d) { return function(e) { return fun(a, b, c, d, e); }; }; }; };
  });
}
function F6(fun) {
  return F(6, fun, function(a) { return function(b) { return function(c) {
    return function(d) { return function(e) { return function(f) {
    return fun(a, b, c, d, e, f); }; }; }; }; };
  });
}
function F7(fun) {
  return F(7, fun, function(a) { return function(b) { return function(c) {
    return function(d) { return function(e) { return function(f) {
    return function(g) { return fun(a, b, c, d, e, f, g); }; }; }; }; }; };
  });
}
function F8(fun) {
  return F(8, fun, function(a) { return function(b) { return function(c) {
    return function(d) { return function(e) { return function(f) {
    return function(g) { return function(h) {
    return fun(a, b, c, d, e, f, g, h); }; }; }; }; }; }; };
  });
}
function F9(fun) {
  return F(9, fun, function(a) { return function(b) { return function(c) {
    return function(d) { return function(e) { return function(f) {
    return function(g) { return function(h) { return function(i) {
    return fun(a, b, c, d, e, f, g, h, i); }; }; }; }; }; }; }; };
  });
}

function A2(fun, a, b) {
  return fun.a === 2 ? fun.f(a, b) : fun(a)(b);
}
function A3(fun, a, b, c) {
  return fun.a === 3 ? fun.f(a, b, c) : fun(a)(b)(c);
}
function A4(fun, a, b, c, d) {
  return fun.a === 4 ? fun.f(a, b, c, d) : fun(a)(b)(c)(d);
}
function A5(fun, a, b, c, d, e) {
  return fun.a === 5 ? fun.f(a, b, c, d, e) : fun(a)(b)(c)(d)(e);
}
function A6(fun, a, b, c, d, e, f) {
  return fun.a === 6 ? fun.f(a, b, c, d, e, f) : fun(a)(b)(c)(d)(e)(f);
}
function A7(fun, a, b, c, d, e, f, g) {
  return fun.a === 7 ? fun.f(a, b, c, d, e, f, g) : fun(a)(b)(c)(d)(e)(f)(g);
}
function A8(fun, a, b, c, d, e, f, g, h) {
  return fun.a === 8 ? fun.f(a, b, c, d, e, f, g, h) : fun(a)(b)(c)(d)(e)(f)(g)(h);
}
function A9(fun, a, b, c, d, e, f, g, h, i) {
  return fun.a === 9 ? fun.f(a, b, c, d, e, f, g, h, i) : fun(a)(b)(c)(d)(e)(f)(g)(h)(i);
}




var _List_Nil = { $: 0 };
var _List_Nil_UNUSED = { $: '[]' };

function _List_Cons(hd, tl) { return { $: 1, a: hd, b: tl }; }
function _List_Cons_UNUSED(hd, tl) { return { $: '::', a: hd, b: tl }; }


var _List_cons = F2(_List_Cons);

function _List_fromArray(arr)
{
	var out = _List_Nil;
	for (var i = arr.length; i--; )
	{
		out = _List_Cons(arr[i], out);
	}
	return out;
}

function _List_toArray(xs)
{
	for (var out = []; xs.b; xs = xs.b) // WHILE_CONS
	{
		out.push(xs.a);
	}
	return out;
}

var _List_map2 = F3(function(f, xs, ys)
{
	for (var arr = []; xs.b && ys.b; xs = xs.b, ys = ys.b) // WHILE_CONSES
	{
		arr.push(A2(f, xs.a, ys.a));
	}
	return _List_fromArray(arr);
});

var _List_map3 = F4(function(f, xs, ys, zs)
{
	for (var arr = []; xs.b && ys.b && zs.b; xs = xs.b, ys = ys.b, zs = zs.b) // WHILE_CONSES
	{
		arr.push(A3(f, xs.a, ys.a, zs.a));
	}
	return _List_fromArray(arr);
});

var _List_map4 = F5(function(f, ws, xs, ys, zs)
{
	for (var arr = []; ws.b && xs.b && ys.b && zs.b; ws = ws.b, xs = xs.b, ys = ys.b, zs = zs.b) // WHILE_CONSES
	{
		arr.push(A4(f, ws.a, xs.a, ys.a, zs.a));
	}
	return _List_fromArray(arr);
});

var _List_map5 = F6(function(f, vs, ws, xs, ys, zs)
{
	for (var arr = []; vs.b && ws.b && xs.b && ys.b && zs.b; vs = vs.b, ws = ws.b, xs = xs.b, ys = ys.b, zs = zs.b) // WHILE_CONSES
	{
		arr.push(A5(f, vs.a, ws.a, xs.a, ys.a, zs.a));
	}
	return _List_fromArray(arr);
});

var _List_sortBy = F2(function(f, xs)
{
	return _List_fromArray(_List_toArray(xs).sort(function(a, b) {
		return _Utils_cmp(f(a), f(b));
	}));
});

var _List_sortWith = F2(function(f, xs)
{
	return _List_fromArray(_List_toArray(xs).sort(function(a, b) {
		var ord = A2(f, a, b);
		return ord === $elm$core$Basics$EQ ? 0 : ord === $elm$core$Basics$LT ? -1 : 1;
	}));
});



var _JsArray_empty = [];

function _JsArray_singleton(value)
{
    return [value];
}

function _JsArray_length(array)
{
    return array.length;
}

var _JsArray_initialize = F3(function(size, offset, func)
{
    var result = new Array(size);

    for (var i = 0; i < size; i++)
    {
        result[i] = func(offset + i);
    }

    return result;
});

var _JsArray_initializeFromList = F2(function (max, ls)
{
    var result = new Array(max);

    for (var i = 0; i < max && ls.b; i++)
    {
        result[i] = ls.a;
        ls = ls.b;
    }

    result.length = i;
    return _Utils_Tuple2(result, ls);
});

var _JsArray_unsafeGet = F2(function(index, array)
{
    return array[index];
});

var _JsArray_unsafeSet = F3(function(index, value, array)
{
    var length = array.length;
    var result = new Array(length);

    for (var i = 0; i < length; i++)
    {
        result[i] = array[i];
    }

    result[index] = value;
    return result;
});

var _JsArray_push = F2(function(value, array)
{
    var length = array.length;
    var result = new Array(length + 1);

    for (var i = 0; i < length; i++)
    {
        result[i] = array[i];
    }

    result[length] = value;
    return result;
});

var _JsArray_foldl = F3(function(func, acc, array)
{
    var length = array.length;

    for (var i = 0; i < length; i++)
    {
        acc = A2(func, array[i], acc);
    }

    return acc;
});

var _JsArray_foldr = F3(function(func, acc, array)
{
    for (var i = array.length - 1; i >= 0; i--)
    {
        acc = A2(func, array[i], acc);
    }

    return acc;
});

var _JsArray_map = F2(function(func, array)
{
    var length = array.length;
    var result = new Array(length);

    for (var i = 0; i < length; i++)
    {
        result[i] = func(array[i]);
    }

    return result;
});

var _JsArray_indexedMap = F3(function(func, offset, array)
{
    var length = array.length;
    var result = new Array(length);

    for (var i = 0; i < length; i++)
    {
        result[i] = A2(func, offset + i, array[i]);
    }

    return result;
});

var _JsArray_slice = F3(function(from, to, array)
{
    return array.slice(from, to);
});

var _JsArray_appendN = F3(function(n, dest, source)
{
    var destLen = dest.length;
    var itemsToCopy = n - destLen;

    if (itemsToCopy > source.length)
    {
        itemsToCopy = source.length;
    }

    var size = destLen + itemsToCopy;
    var result = new Array(size);

    for (var i = 0; i < destLen; i++)
    {
        result[i] = dest[i];
    }

    for (var i = 0; i < itemsToCopy; i++)
    {
        result[i + destLen] = source[i];
    }

    return result;
});



// LOG

var _Debug_log = F2(function(tag, value)
{
	return value;
});

var _Debug_log_UNUSED = F2(function(tag, value)
{
	console.log(tag + ': ' + _Debug_toString(value));
	return value;
});


// TODOS

function _Debug_todo(moduleName, region)
{
	return function(message) {
		_Debug_crash(8, moduleName, region, message);
	};
}

function _Debug_todoCase(moduleName, region, value)
{
	return function(message) {
		_Debug_crash(9, moduleName, region, value, message);
	};
}


// TO STRING

function _Debug_toString(value)
{
	return '<internals>';
}

function _Debug_toString_UNUSED(value)
{
	return _Debug_toAnsiString(false, value);
}

function _Debug_toAnsiString(ansi, value)
{
	if (typeof value === 'function')
	{
		return _Debug_internalColor(ansi, '<function>');
	}

	if (typeof value === 'boolean')
	{
		return _Debug_ctorColor(ansi, value ? 'True' : 'False');
	}

	if (typeof value === 'number')
	{
		return _Debug_numberColor(ansi, value + '');
	}

	if (value instanceof String)
	{
		return _Debug_charColor(ansi, "'" + _Debug_addSlashes(value, true) + "'");
	}

	if (typeof value === 'string')
	{
		return _Debug_stringColor(ansi, '"' + _Debug_addSlashes(value, false) + '"');
	}

	if (typeof value === 'object' && '$' in value)
	{
		var tag = value.$;

		if (typeof tag === 'number')
		{
			return _Debug_internalColor(ansi, '<internals>');
		}

		if (tag[0] === '#')
		{
			var output = [];
			for (var k in value)
			{
				if (k === '$') continue;
				output.push(_Debug_toAnsiString(ansi, value[k]));
			}
			return '(' + output.join(',') + ')';
		}

		if (tag === 'Set_elm_builtin')
		{
			return _Debug_ctorColor(ansi, 'Set')
				+ _Debug_fadeColor(ansi, '.fromList') + ' '
				+ _Debug_toAnsiString(ansi, $elm$core$Set$toList(value));
		}

		if (tag === 'RBNode_elm_builtin' || tag === 'RBEmpty_elm_builtin')
		{
			return _Debug_ctorColor(ansi, 'Dict')
				+ _Debug_fadeColor(ansi, '.fromList') + ' '
				+ _Debug_toAnsiString(ansi, $elm$core$Dict$toList(value));
		}

		if (tag === 'Array_elm_builtin')
		{
			return _Debug_ctorColor(ansi, 'Array')
				+ _Debug_fadeColor(ansi, '.fromList') + ' '
				+ _Debug_toAnsiString(ansi, $elm$core$Array$toList(value));
		}

		if (tag === '::' || tag === '[]')
		{
			var output = '[';

			value.b && (output += _Debug_toAnsiString(ansi, value.a), value = value.b)

			for (; value.b; value = value.b) // WHILE_CONS
			{
				output += ',' + _Debug_toAnsiString(ansi, value.a);
			}
			return output + ']';
		}

		var output = '';
		for (var i in value)
		{
			if (i === '$') continue;
			var str = _Debug_toAnsiString(ansi, value[i]);
			var c0 = str[0];
			var parenless = c0 === '{' || c0 === '(' || c0 === '[' || c0 === '<' || c0 === '"' || str.indexOf(' ') < 0;
			output += ' ' + (parenless ? str : '(' + str + ')');
		}
		return _Debug_ctorColor(ansi, tag) + output;
	}

	if (typeof DataView === 'function' && value instanceof DataView)
	{
		return _Debug_stringColor(ansi, '<' + value.byteLength + ' bytes>');
	}

	if (typeof File !== 'undefined' && value instanceof File)
	{
		return _Debug_internalColor(ansi, '<' + value.name + '>');
	}

	if (typeof value === 'object')
	{
		var output = [];
		for (var key in value)
		{
			var field = key[0] === '_' ? key.slice(1) : key;
			output.push(_Debug_fadeColor(ansi, field) + ' = ' + _Debug_toAnsiString(ansi, value[key]));
		}
		if (output.length === 0)
		{
			return '{}';
		}
		return '{ ' + output.join(', ') + ' }';
	}

	return _Debug_internalColor(ansi, '<internals>');
}

function _Debug_addSlashes(str, isChar)
{
	var s = str
		.replace(/\\/g, '\\\\')
		.replace(/\n/g, '\\n')
		.replace(/\t/g, '\\t')
		.replace(/\r/g, '\\r')
		.replace(/\v/g, '\\v')
		.replace(/\0/g, '\\0');

	if (isChar)
	{
		return s.replace(/\'/g, '\\\'');
	}
	else
	{
		return s.replace(/\"/g, '\\"');
	}
}

function _Debug_ctorColor(ansi, string)
{
	return ansi ? '\x1b[96m' + string + '\x1b[0m' : string;
}

function _Debug_numberColor(ansi, string)
{
	return ansi ? '\x1b[95m' + string + '\x1b[0m' : string;
}

function _Debug_stringColor(ansi, string)
{
	return ansi ? '\x1b[93m' + string + '\x1b[0m' : string;
}

function _Debug_charColor(ansi, string)
{
	return ansi ? '\x1b[92m' + string + '\x1b[0m' : string;
}

function _Debug_fadeColor(ansi, string)
{
	return ansi ? '\x1b[37m' + string + '\x1b[0m' : string;
}

function _Debug_internalColor(ansi, string)
{
	return ansi ? '\x1b[36m' + string + '\x1b[0m' : string;
}

function _Debug_toHexDigit(n)
{
	return String.fromCharCode(n < 10 ? 48 + n : 55 + n);
}


// CRASH


function _Debug_crash(identifier)
{
	throw new Error('https://github.com/elm/core/blob/1.0.0/hints/' + identifier + '.md');
}


function _Debug_crash_UNUSED(identifier, fact1, fact2, fact3, fact4)
{
	switch(identifier)
	{
		case 0:
			throw new Error('What node should I take over? In JavaScript I need something like:\n\n    Elm.Main.init({\n        node: document.getElementById("elm-node")\n    })\n\nYou need to do this with any Browser.sandbox or Browser.element program.');

		case 1:
			throw new Error('Browser.application programs cannot handle URLs like this:\n\n    ' + document.location.href + '\n\nWhat is the root? The root of your file system? Try looking at this program with `elm reactor` or some other server.');

		case 2:
			var jsonErrorString = fact1;
			throw new Error('Problem with the flags given to your Elm program on initialization.\n\n' + jsonErrorString);

		case 3:
			var portName = fact1;
			throw new Error('There can only be one port named `' + portName + '`, but your program has multiple.');

		case 4:
			var portName = fact1;
			var problem = fact2;
			throw new Error('Trying to send an unexpected type of value through port `' + portName + '`:\n' + problem);

		case 5:
			throw new Error('Trying to use `(==)` on functions.\nThere is no way to know if functions are "the same" in the Elm sense.\nRead more about this at https://package.elm-lang.org/packages/elm/core/latest/Basics#== which describes why it is this way and what the better version will look like.');

		case 6:
			var moduleName = fact1;
			throw new Error('Your page is loading multiple Elm scripts with a module named ' + moduleName + '. Maybe a duplicate script is getting loaded accidentally? If not, rename one of them so I know which is which!');

		case 8:
			var moduleName = fact1;
			var region = fact2;
			var message = fact3;
			throw new Error('TODO in module `' + moduleName + '` ' + _Debug_regionToString(region) + '\n\n' + message);

		case 9:
			var moduleName = fact1;
			var region = fact2;
			var value = fact3;
			var message = fact4;
			throw new Error(
				'TODO in module `' + moduleName + '` from the `case` expression '
				+ _Debug_regionToString(region) + '\n\nIt received the following value:\n\n    '
				+ _Debug_toString(value).replace('\n', '\n    ')
				+ '\n\nBut the branch that handles it says:\n\n    ' + message.replace('\n', '\n    ')
			);

		case 10:
			throw new Error('Bug in https://github.com/elm/virtual-dom/issues');

		case 11:
			throw new Error('Cannot perform mod 0. Division by zero error.');
	}
}

function _Debug_regionToString(region)
{
	if (region.be.aU === region.bq.aU)
	{
		return 'on line ' + region.be.aU;
	}
	return 'on lines ' + region.be.aU + ' through ' + region.bq.aU;
}



// EQUALITY

function _Utils_eq(x, y)
{
	for (
		var pair, stack = [], isEqual = _Utils_eqHelp(x, y, 0, stack);
		isEqual && (pair = stack.pop());
		isEqual = _Utils_eqHelp(pair.a, pair.b, 0, stack)
		)
	{}

	return isEqual;
}

function _Utils_eqHelp(x, y, depth, stack)
{
	if (x === y)
	{
		return true;
	}

	if (typeof x !== 'object' || x === null || y === null)
	{
		typeof x === 'function' && _Debug_crash(5);
		return false;
	}

	if (depth > 100)
	{
		stack.push(_Utils_Tuple2(x,y));
		return true;
	}

	/**_UNUSED/
	if (x.$ === 'Set_elm_builtin')
	{
		x = $elm$core$Set$toList(x);
		y = $elm$core$Set$toList(y);
	}
	if (x.$ === 'RBNode_elm_builtin' || x.$ === 'RBEmpty_elm_builtin')
	{
		x = $elm$core$Dict$toList(x);
		y = $elm$core$Dict$toList(y);
	}
	//*/

	/**/
	if (x.$ < 0)
	{
		x = $elm$core$Dict$toList(x);
		y = $elm$core$Dict$toList(y);
	}
	//*/

	for (var key in x)
	{
		if (!_Utils_eqHelp(x[key], y[key], depth + 1, stack))
		{
			return false;
		}
	}
	return true;
}

var _Utils_equal = F2(_Utils_eq);
var _Utils_notEqual = F2(function(a, b) { return !_Utils_eq(a,b); });



// COMPARISONS

// Code in Generate/JavaScript.hs, Basics.js, and List.js depends on
// the particular integer values assigned to LT, EQ, and GT.

function _Utils_cmp(x, y, ord)
{
	if (typeof x !== 'object')
	{
		return x === y ? /*EQ*/ 0 : x < y ? /*LT*/ -1 : /*GT*/ 1;
	}

	/**_UNUSED/
	if (x instanceof String)
	{
		var a = x.valueOf();
		var b = y.valueOf();
		return a === b ? 0 : a < b ? -1 : 1;
	}
	//*/

	/**/
	if (typeof x.$ === 'undefined')
	//*/
	/**_UNUSED/
	if (x.$[0] === '#')
	//*/
	{
		return (ord = _Utils_cmp(x.a, y.a))
			? ord
			: (ord = _Utils_cmp(x.b, y.b))
				? ord
				: _Utils_cmp(x.c, y.c);
	}

	// traverse conses until end of a list or a mismatch
	for (; x.b && y.b && !(ord = _Utils_cmp(x.a, y.a)); x = x.b, y = y.b) {} // WHILE_CONSES
	return ord || (x.b ? /*GT*/ 1 : y.b ? /*LT*/ -1 : /*EQ*/ 0);
}

var _Utils_lt = F2(function(a, b) { return _Utils_cmp(a, b) < 0; });
var _Utils_le = F2(function(a, b) { return _Utils_cmp(a, b) < 1; });
var _Utils_gt = F2(function(a, b) { return _Utils_cmp(a, b) > 0; });
var _Utils_ge = F2(function(a, b) { return _Utils_cmp(a, b) >= 0; });

var _Utils_compare = F2(function(x, y)
{
	var n = _Utils_cmp(x, y);
	return n < 0 ? $elm$core$Basics$LT : n ? $elm$core$Basics$GT : $elm$core$Basics$EQ;
});


// COMMON VALUES

var _Utils_Tuple0 = 0;
var _Utils_Tuple0_UNUSED = { $: '#0' };

function _Utils_Tuple2(a, b) { return { a: a, b: b }; }
function _Utils_Tuple2_UNUSED(a, b) { return { $: '#2', a: a, b: b }; }

function _Utils_Tuple3(a, b, c) { return { a: a, b: b, c: c }; }
function _Utils_Tuple3_UNUSED(a, b, c) { return { $: '#3', a: a, b: b, c: c }; }

function _Utils_chr(c) { return c; }
function _Utils_chr_UNUSED(c) { return new String(c); }


// RECORDS

function _Utils_update(oldRecord, updatedFields)
{
	var newRecord = {};

	for (var key in oldRecord)
	{
		newRecord[key] = oldRecord[key];
	}

	for (var key in updatedFields)
	{
		newRecord[key] = updatedFields[key];
	}

	return newRecord;
}


// APPEND

var _Utils_append = F2(_Utils_ap);

function _Utils_ap(xs, ys)
{
	// append Strings
	if (typeof xs === 'string')
	{
		return xs + ys;
	}

	// append Lists
	if (!xs.b)
	{
		return ys;
	}
	var root = _List_Cons(xs.a, ys);
	xs = xs.b
	for (var curr = root; xs.b; xs = xs.b) // WHILE_CONS
	{
		curr = curr.b = _List_Cons(xs.a, ys);
	}
	return root;
}



// TASKS

function _Scheduler_succeed(value)
{
	return {
		$: 0,
		a: value
	};
}

function _Scheduler_fail(error)
{
	return {
		$: 1,
		a: error
	};
}

function _Scheduler_binding(callback)
{
	return {
		$: 2,
		b: callback,
		c: null
	};
}

var _Scheduler_andThen = F2(function(callback, task)
{
	return {
		$: 3,
		b: callback,
		d: task
	};
});

var _Scheduler_onError = F2(function(callback, task)
{
	return {
		$: 4,
		b: callback,
		d: task
	};
});

function _Scheduler_receive(callback)
{
	return {
		$: 5,
		b: callback
	};
}


// PROCESSES

var _Scheduler_guid = 0;

function _Scheduler_rawSpawn(task)
{
	var proc = {
		$: 0,
		e: _Scheduler_guid++,
		f: task,
		g: null,
		h: []
	};

	_Scheduler_enqueue(proc);

	return proc;
}

function _Scheduler_spawn(task)
{
	return _Scheduler_binding(function(callback) {
		callback(_Scheduler_succeed(_Scheduler_rawSpawn(task)));
	});
}

function _Scheduler_rawSend(proc, msg)
{
	proc.h.push(msg);
	_Scheduler_enqueue(proc);
}

var _Scheduler_send = F2(function(proc, msg)
{
	return _Scheduler_binding(function(callback) {
		_Scheduler_rawSend(proc, msg);
		callback(_Scheduler_succeed(_Utils_Tuple0));
	});
});

function _Scheduler_kill(proc)
{
	return _Scheduler_binding(function(callback) {
		var task = proc.f;
		if (task.$ === 2 && task.c)
		{
			task.c();
		}

		proc.f = null;

		callback(_Scheduler_succeed(_Utils_Tuple0));
	});
}


/* STEP PROCESSES

type alias Process =
  { $ : tag
  , id : unique_id
  , root : Task
  , stack : null | { $: SUCCEED | FAIL, a: callback, b: stack }
  , mailbox : [msg]
  }

*/


var _Scheduler_working = false;
var _Scheduler_queue = [];


function _Scheduler_enqueue(proc)
{
	_Scheduler_queue.push(proc);
	if (_Scheduler_working)
	{
		return;
	}
	_Scheduler_working = true;
	while (proc = _Scheduler_queue.shift())
	{
		_Scheduler_step(proc);
	}
	_Scheduler_working = false;
}


function _Scheduler_step(proc)
{
	while (proc.f)
	{
		var rootTag = proc.f.$;
		if (rootTag === 0 || rootTag === 1)
		{
			while (proc.g && proc.g.$ !== rootTag)
			{
				proc.g = proc.g.i;
			}
			if (!proc.g)
			{
				return;
			}
			proc.f = proc.g.b(proc.f.a);
			proc.g = proc.g.i;
		}
		else if (rootTag === 2)
		{
			proc.f.c = proc.f.b(function(newRoot) {
				proc.f = newRoot;
				_Scheduler_enqueue(proc);
			});
			return;
		}
		else if (rootTag === 5)
		{
			if (proc.h.length === 0)
			{
				return;
			}
			proc.f = proc.f.b(proc.h.shift());
		}
		else // if (rootTag === 3 || rootTag === 4)
		{
			proc.g = {
				$: rootTag === 3 ? 0 : 1,
				b: proc.f.b,
				i: proc.g
			};
			proc.f = proc.f.d;
		}
	}
}



function _Time_now(millisToPosix)
{
	return _Scheduler_binding(function(callback)
	{
		callback(_Scheduler_succeed(millisToPosix(Date.now())));
	});
}

var _Time_setInterval = F2(function(interval, task)
{
	return _Scheduler_binding(function(callback)
	{
		var id = setInterval(function() { _Scheduler_rawSpawn(task); }, interval);
		return function() { clearInterval(id); };
	});
});

function _Time_here()
{
	return _Scheduler_binding(function(callback)
	{
		callback(_Scheduler_succeed(
			A2($elm$time$Time$customZone, -(new Date().getTimezoneOffset()), _List_Nil)
		));
	});
}


function _Time_getZoneName()
{
	return _Scheduler_binding(function(callback)
	{
		try
		{
			var name = $elm$time$Time$Name(Intl.DateTimeFormat().resolvedOptions().timeZone);
		}
		catch (e)
		{
			var name = $elm$time$Time$Offset(new Date().getTimezoneOffset());
		}
		callback(_Scheduler_succeed(name));
	});
}



// MATH

var _Basics_add = F2(function(a, b) { return a + b; });
var _Basics_sub = F2(function(a, b) { return a - b; });
var _Basics_mul = F2(function(a, b) { return a * b; });
var _Basics_fdiv = F2(function(a, b) { return a / b; });
var _Basics_idiv = F2(function(a, b) { return (a / b) | 0; });
var _Basics_pow = F2(Math.pow);

var _Basics_remainderBy = F2(function(b, a) { return a % b; });

// https://www.microsoft.com/en-us/research/wp-content/uploads/2016/02/divmodnote-letter.pdf
var _Basics_modBy = F2(function(modulus, x)
{
	var answer = x % modulus;
	return modulus === 0
		? _Debug_crash(11)
		:
	((answer > 0 && modulus < 0) || (answer < 0 && modulus > 0))
		? answer + modulus
		: answer;
});


// TRIGONOMETRY

var _Basics_pi = Math.PI;
var _Basics_e = Math.E;
var _Basics_cos = Math.cos;
var _Basics_sin = Math.sin;
var _Basics_tan = Math.tan;
var _Basics_acos = Math.acos;
var _Basics_asin = Math.asin;
var _Basics_atan = Math.atan;
var _Basics_atan2 = F2(Math.atan2);


// MORE MATH

function _Basics_toFloat(x) { return x; }
function _Basics_truncate(n) { return n | 0; }
function _Basics_isInfinite(n) { return n === Infinity || n === -Infinity; }

var _Basics_ceiling = Math.ceil;
var _Basics_floor = Math.floor;
var _Basics_round = Math.round;
var _Basics_sqrt = Math.sqrt;
var _Basics_log = Math.log;
var _Basics_isNaN = isNaN;


// BOOLEANS

function _Basics_not(bool) { return !bool; }
var _Basics_and = F2(function(a, b) { return a && b; });
var _Basics_or  = F2(function(a, b) { return a || b; });
var _Basics_xor = F2(function(a, b) { return a !== b; });



var _String_cons = F2(function(chr, str)
{
	return chr + str;
});

function _String_uncons(string)
{
	var word = string.charCodeAt(0);
	return !isNaN(word)
		? $elm$core$Maybe$Just(
			0xD800 <= word && word <= 0xDBFF
				? _Utils_Tuple2(_Utils_chr(string[0] + string[1]), string.slice(2))
				: _Utils_Tuple2(_Utils_chr(string[0]), string.slice(1))
		)
		: $elm$core$Maybe$Nothing;
}

var _String_append = F2(function(a, b)
{
	return a + b;
});

function _String_length(str)
{
	return str.length;
}

var _String_map = F2(function(func, string)
{
	var len = string.length;
	var array = new Array(len);
	var i = 0;
	while (i < len)
	{
		var word = string.charCodeAt(i);
		if (0xD800 <= word && word <= 0xDBFF)
		{
			array[i] = func(_Utils_chr(string[i] + string[i+1]));
			i += 2;
			continue;
		}
		array[i] = func(_Utils_chr(string[i]));
		i++;
	}
	return array.join('');
});

var _String_filter = F2(function(isGood, str)
{
	var arr = [];
	var len = str.length;
	var i = 0;
	while (i < len)
	{
		var char = str[i];
		var word = str.charCodeAt(i);
		i++;
		if (0xD800 <= word && word <= 0xDBFF)
		{
			char += str[i];
			i++;
		}

		if (isGood(_Utils_chr(char)))
		{
			arr.push(char);
		}
	}
	return arr.join('');
});

function _String_reverse(str)
{
	var len = str.length;
	var arr = new Array(len);
	var i = 0;
	while (i < len)
	{
		var word = str.charCodeAt(i);
		if (0xD800 <= word && word <= 0xDBFF)
		{
			arr[len - i] = str[i + 1];
			i++;
			arr[len - i] = str[i - 1];
			i++;
		}
		else
		{
			arr[len - i] = str[i];
			i++;
		}
	}
	return arr.join('');
}

var _String_foldl = F3(function(func, state, string)
{
	var len = string.length;
	var i = 0;
	while (i < len)
	{
		var char = string[i];
		var word = string.charCodeAt(i);
		i++;
		if (0xD800 <= word && word <= 0xDBFF)
		{
			char += string[i];
			i++;
		}
		state = A2(func, _Utils_chr(char), state);
	}
	return state;
});

var _String_foldr = F3(function(func, state, string)
{
	var i = string.length;
	while (i--)
	{
		var char = string[i];
		var word = string.charCodeAt(i);
		if (0xDC00 <= word && word <= 0xDFFF)
		{
			i--;
			char = string[i] + char;
		}
		state = A2(func, _Utils_chr(char), state);
	}
	return state;
});

var _String_split = F2(function(sep, str)
{
	return str.split(sep);
});

var _String_join = F2(function(sep, strs)
{
	return strs.join(sep);
});

var _String_slice = F3(function(start, end, str) {
	return str.slice(start, end);
});

function _String_trim(str)
{
	return str.trim();
}

function _String_trimLeft(str)
{
	return str.replace(/^\s+/, '');
}

function _String_trimRight(str)
{
	return str.replace(/\s+$/, '');
}

function _String_words(str)
{
	return _List_fromArray(str.trim().split(/\s+/g));
}

function _String_lines(str)
{
	return _List_fromArray(str.split(/\r\n|\r|\n/g));
}

function _String_toUpper(str)
{
	return str.toUpperCase();
}

function _String_toLower(str)
{
	return str.toLowerCase();
}

var _String_any = F2(function(isGood, string)
{
	var i = string.length;
	while (i--)
	{
		var char = string[i];
		var word = string.charCodeAt(i);
		if (0xDC00 <= word && word <= 0xDFFF)
		{
			i--;
			char = string[i] + char;
		}
		if (isGood(_Utils_chr(char)))
		{
			return true;
		}
	}
	return false;
});

var _String_all = F2(function(isGood, string)
{
	var i = string.length;
	while (i--)
	{
		var char = string[i];
		var word = string.charCodeAt(i);
		if (0xDC00 <= word && word <= 0xDFFF)
		{
			i--;
			char = string[i] + char;
		}
		if (!isGood(_Utils_chr(char)))
		{
			return false;
		}
	}
	return true;
});

var _String_contains = F2(function(sub, str)
{
	return str.indexOf(sub) > -1;
});

var _String_startsWith = F2(function(sub, str)
{
	return str.indexOf(sub) === 0;
});

var _String_endsWith = F2(function(sub, str)
{
	return str.length >= sub.length &&
		str.lastIndexOf(sub) === str.length - sub.length;
});

var _String_indexes = F2(function(sub, str)
{
	var subLen = sub.length;

	if (subLen < 1)
	{
		return _List_Nil;
	}

	var i = 0;
	var is = [];

	while ((i = str.indexOf(sub, i)) > -1)
	{
		is.push(i);
		i = i + subLen;
	}

	return _List_fromArray(is);
});


// TO STRING

function _String_fromNumber(number)
{
	return number + '';
}


// INT CONVERSIONS

function _String_toInt(str)
{
	var total = 0;
	var code0 = str.charCodeAt(0);
	var start = code0 == 0x2B /* + */ || code0 == 0x2D /* - */ ? 1 : 0;

	for (var i = start; i < str.length; ++i)
	{
		var code = str.charCodeAt(i);
		if (code < 0x30 || 0x39 < code)
		{
			return $elm$core$Maybe$Nothing;
		}
		total = 10 * total + code - 0x30;
	}

	return i == start
		? $elm$core$Maybe$Nothing
		: $elm$core$Maybe$Just(code0 == 0x2D ? -total : total);
}


// FLOAT CONVERSIONS

function _String_toFloat(s)
{
	// check if it is a hex, octal, or binary number
	if (s.length === 0 || /[\sxbo]/.test(s))
	{
		return $elm$core$Maybe$Nothing;
	}
	var n = +s;
	// faster isNaN check
	return n === n ? $elm$core$Maybe$Just(n) : $elm$core$Maybe$Nothing;
}

function _String_fromList(chars)
{
	return _List_toArray(chars).join('');
}




function _Char_toCode(char)
{
	var code = char.charCodeAt(0);
	if (0xD800 <= code && code <= 0xDBFF)
	{
		return (code - 0xD800) * 0x400 + char.charCodeAt(1) - 0xDC00 + 0x10000
	}
	return code;
}

function _Char_fromCode(code)
{
	return _Utils_chr(
		(code < 0 || 0x10FFFF < code)
			? '\uFFFD'
			:
		(code <= 0xFFFF)
			? String.fromCharCode(code)
			:
		(code -= 0x10000,
			String.fromCharCode(Math.floor(code / 0x400) + 0xD800, code % 0x400 + 0xDC00)
		)
	);
}

function _Char_toUpper(char)
{
	return _Utils_chr(char.toUpperCase());
}

function _Char_toLower(char)
{
	return _Utils_chr(char.toLowerCase());
}

function _Char_toLocaleUpper(char)
{
	return _Utils_chr(char.toLocaleUpperCase());
}

function _Char_toLocaleLower(char)
{
	return _Utils_chr(char.toLocaleLowerCase());
}



/**_UNUSED/
function _Json_errorToString(error)
{
	return $elm$json$Json$Decode$errorToString(error);
}
//*/


// CORE DECODERS

function _Json_succeed(msg)
{
	return {
		$: 0,
		a: msg
	};
}

function _Json_fail(msg)
{
	return {
		$: 1,
		a: msg
	};
}

function _Json_decodePrim(decoder)
{
	return { $: 2, b: decoder };
}

var _Json_decodeInt = _Json_decodePrim(function(value) {
	return (typeof value !== 'number')
		? _Json_expecting('an INT', value)
		:
	(-2147483647 < value && value < 2147483647 && (value | 0) === value)
		? $elm$core$Result$Ok(value)
		:
	(isFinite(value) && !(value % 1))
		? $elm$core$Result$Ok(value)
		: _Json_expecting('an INT', value);
});

var _Json_decodeBool = _Json_decodePrim(function(value) {
	return (typeof value === 'boolean')
		? $elm$core$Result$Ok(value)
		: _Json_expecting('a BOOL', value);
});

var _Json_decodeFloat = _Json_decodePrim(function(value) {
	return (typeof value === 'number')
		? $elm$core$Result$Ok(value)
		: _Json_expecting('a FLOAT', value);
});

var _Json_decodeValue = _Json_decodePrim(function(value) {
	return $elm$core$Result$Ok(_Json_wrap(value));
});

var _Json_decodeString = _Json_decodePrim(function(value) {
	return (typeof value === 'string')
		? $elm$core$Result$Ok(value)
		: (value instanceof String)
			? $elm$core$Result$Ok(value + '')
			: _Json_expecting('a STRING', value);
});

function _Json_decodeList(decoder) { return { $: 3, b: decoder }; }
function _Json_decodeArray(decoder) { return { $: 4, b: decoder }; }

function _Json_decodeNull(value) { return { $: 5, c: value }; }

var _Json_decodeField = F2(function(field, decoder)
{
	return {
		$: 6,
		d: field,
		b: decoder
	};
});

var _Json_decodeIndex = F2(function(index, decoder)
{
	return {
		$: 7,
		e: index,
		b: decoder
	};
});

function _Json_decodeKeyValuePairs(decoder)
{
	return {
		$: 8,
		b: decoder
	};
}

function _Json_mapMany(f, decoders)
{
	return {
		$: 9,
		f: f,
		g: decoders
	};
}

var _Json_andThen = F2(function(callback, decoder)
{
	return {
		$: 10,
		b: decoder,
		h: callback
	};
});

function _Json_oneOf(decoders)
{
	return {
		$: 11,
		g: decoders
	};
}


// DECODING OBJECTS

var _Json_map1 = F2(function(f, d1)
{
	return _Json_mapMany(f, [d1]);
});

var _Json_map2 = F3(function(f, d1, d2)
{
	return _Json_mapMany(f, [d1, d2]);
});

var _Json_map3 = F4(function(f, d1, d2, d3)
{
	return _Json_mapMany(f, [d1, d2, d3]);
});

var _Json_map4 = F5(function(f, d1, d2, d3, d4)
{
	return _Json_mapMany(f, [d1, d2, d3, d4]);
});

var _Json_map5 = F6(function(f, d1, d2, d3, d4, d5)
{
	return _Json_mapMany(f, [d1, d2, d3, d4, d5]);
});

var _Json_map6 = F7(function(f, d1, d2, d3, d4, d5, d6)
{
	return _Json_mapMany(f, [d1, d2, d3, d4, d5, d6]);
});

var _Json_map7 = F8(function(f, d1, d2, d3, d4, d5, d6, d7)
{
	return _Json_mapMany(f, [d1, d2, d3, d4, d5, d6, d7]);
});

var _Json_map8 = F9(function(f, d1, d2, d3, d4, d5, d6, d7, d8)
{
	return _Json_mapMany(f, [d1, d2, d3, d4, d5, d6, d7, d8]);
});


// DECODE

var _Json_runOnString = F2(function(decoder, string)
{
	try
	{
		var value = JSON.parse(string);
		return _Json_runHelp(decoder, value);
	}
	catch (e)
	{
		return $elm$core$Result$Err(A2($elm$json$Json$Decode$Failure, 'This is not valid JSON! ' + e.message, _Json_wrap(string)));
	}
});

var _Json_run = F2(function(decoder, value)
{
	return _Json_runHelp(decoder, _Json_unwrap(value));
});

function _Json_runHelp(decoder, value)
{
	switch (decoder.$)
	{
		case 2:
			return decoder.b(value);

		case 5:
			return (value === null)
				? $elm$core$Result$Ok(decoder.c)
				: _Json_expecting('null', value);

		case 3:
			if (!_Json_isArray(value))
			{
				return _Json_expecting('a LIST', value);
			}
			return _Json_runArrayDecoder(decoder.b, value, _List_fromArray);

		case 4:
			if (!_Json_isArray(value))
			{
				return _Json_expecting('an ARRAY', value);
			}
			return _Json_runArrayDecoder(decoder.b, value, _Json_toElmArray);

		case 6:
			var field = decoder.d;
			if (typeof value !== 'object' || value === null || !(field in value))
			{
				return _Json_expecting('an OBJECT with a field named `' + field + '`', value);
			}
			var result = _Json_runHelp(decoder.b, value[field]);
			return ($elm$core$Result$isOk(result)) ? result : $elm$core$Result$Err(A2($elm$json$Json$Decode$Field, field, result.a));

		case 7:
			var index = decoder.e;
			if (!_Json_isArray(value))
			{
				return _Json_expecting('an ARRAY', value);
			}
			if (index >= value.length)
			{
				return _Json_expecting('a LONGER array. Need index ' + index + ' but only see ' + value.length + ' entries', value);
			}
			var result = _Json_runHelp(decoder.b, value[index]);
			return ($elm$core$Result$isOk(result)) ? result : $elm$core$Result$Err(A2($elm$json$Json$Decode$Index, index, result.a));

		case 8:
			if (typeof value !== 'object' || value === null || _Json_isArray(value))
			{
				return _Json_expecting('an OBJECT', value);
			}

			var keyValuePairs = _List_Nil;
			// TODO test perf of Object.keys and switch when support is good enough
			for (var key in value)
			{
				if (value.hasOwnProperty(key))
				{
					var result = _Json_runHelp(decoder.b, value[key]);
					if (!$elm$core$Result$isOk(result))
					{
						return $elm$core$Result$Err(A2($elm$json$Json$Decode$Field, key, result.a));
					}
					keyValuePairs = _List_Cons(_Utils_Tuple2(key, result.a), keyValuePairs);
				}
			}
			return $elm$core$Result$Ok($elm$core$List$reverse(keyValuePairs));

		case 9:
			var answer = decoder.f;
			var decoders = decoder.g;
			for (var i = 0; i < decoders.length; i++)
			{
				var result = _Json_runHelp(decoders[i], value);
				if (!$elm$core$Result$isOk(result))
				{
					return result;
				}
				answer = answer(result.a);
			}
			return $elm$core$Result$Ok(answer);

		case 10:
			var result = _Json_runHelp(decoder.b, value);
			return (!$elm$core$Result$isOk(result))
				? result
				: _Json_runHelp(decoder.h(result.a), value);

		case 11:
			var errors = _List_Nil;
			for (var temp = decoder.g; temp.b; temp = temp.b) // WHILE_CONS
			{
				var result = _Json_runHelp(temp.a, value);
				if ($elm$core$Result$isOk(result))
				{
					return result;
				}
				errors = _List_Cons(result.a, errors);
			}
			return $elm$core$Result$Err($elm$json$Json$Decode$OneOf($elm$core$List$reverse(errors)));

		case 1:
			return $elm$core$Result$Err(A2($elm$json$Json$Decode$Failure, decoder.a, _Json_wrap(value)));

		case 0:
			return $elm$core$Result$Ok(decoder.a);
	}
}

function _Json_runArrayDecoder(decoder, value, toElmValue)
{
	var len = value.length;
	var array = new Array(len);
	for (var i = 0; i < len; i++)
	{
		var result = _Json_runHelp(decoder, value[i]);
		if (!$elm$core$Result$isOk(result))
		{
			return $elm$core$Result$Err(A2($elm$json$Json$Decode$Index, i, result.a));
		}
		array[i] = result.a;
	}
	return $elm$core$Result$Ok(toElmValue(array));
}

function _Json_isArray(value)
{
	return Array.isArray(value) || (typeof FileList !== 'undefined' && value instanceof FileList);
}

function _Json_toElmArray(array)
{
	return A2($elm$core$Array$initialize, array.length, function(i) { return array[i]; });
}

function _Json_expecting(type, value)
{
	return $elm$core$Result$Err(A2($elm$json$Json$Decode$Failure, 'Expecting ' + type, _Json_wrap(value)));
}


// EQUALITY

function _Json_equality(x, y)
{
	if (x === y)
	{
		return true;
	}

	if (x.$ !== y.$)
	{
		return false;
	}

	switch (x.$)
	{
		case 0:
		case 1:
			return x.a === y.a;

		case 2:
			return x.b === y.b;

		case 5:
			return x.c === y.c;

		case 3:
		case 4:
		case 8:
			return _Json_equality(x.b, y.b);

		case 6:
			return x.d === y.d && _Json_equality(x.b, y.b);

		case 7:
			return x.e === y.e && _Json_equality(x.b, y.b);

		case 9:
			return x.f === y.f && _Json_listEquality(x.g, y.g);

		case 10:
			return x.h === y.h && _Json_equality(x.b, y.b);

		case 11:
			return _Json_listEquality(x.g, y.g);
	}
}

function _Json_listEquality(aDecoders, bDecoders)
{
	var len = aDecoders.length;
	if (len !== bDecoders.length)
	{
		return false;
	}
	for (var i = 0; i < len; i++)
	{
		if (!_Json_equality(aDecoders[i], bDecoders[i]))
		{
			return false;
		}
	}
	return true;
}


// ENCODE

var _Json_encode = F2(function(indentLevel, value)
{
	return JSON.stringify(_Json_unwrap(value), null, indentLevel) + '';
});

function _Json_wrap_UNUSED(value) { return { $: 0, a: value }; }
function _Json_unwrap_UNUSED(value) { return value.a; }

function _Json_wrap(value) { return value; }
function _Json_unwrap(value) { return value; }

function _Json_emptyArray() { return []; }
function _Json_emptyObject() { return {}; }

var _Json_addField = F3(function(key, value, object)
{
	object[key] = _Json_unwrap(value);
	return object;
});

function _Json_addEntry(func)
{
	return F2(function(entry, array)
	{
		array.push(_Json_unwrap(func(entry)));
		return array;
	});
}

var _Json_encodeNull = _Json_wrap(null);



function _Process_sleep(time)
{
	return _Scheduler_binding(function(callback) {
		var id = setTimeout(function() {
			callback(_Scheduler_succeed(_Utils_Tuple0));
		}, time);

		return function() { clearTimeout(id); };
	});
}




// PROGRAMS


var _Platform_worker = F4(function(impl, flagDecoder, debugMetadata, args)
{
	return _Platform_initialize(
		flagDecoder,
		args,
		impl.bX,
		impl.b3,
		impl.ca,
		function() { return function() {} }
	);
});



// INITIALIZE A PROGRAM


function _Platform_initialize(flagDecoder, args, init, update, subscriptions, stepperBuilder)
{
	var result = A2(_Json_run, flagDecoder, _Json_wrap(args ? args['flags'] : undefined));
	$elm$core$Result$isOk(result) || _Debug_crash(2 /**_UNUSED/, _Json_errorToString(result.a) /**/);
	var managers = {};
	var initPair = init(result.a);
	var model = initPair.a;
	var stepper = stepperBuilder(sendToApp, model);
	var ports = _Platform_setupEffects(managers, sendToApp);

	function sendToApp(msg, viewMetadata)
	{
		var pair = A2(update, msg, model);
		stepper(model = pair.a, viewMetadata);
		_Platform_enqueueEffects(managers, pair.b, subscriptions(model));
	}

	_Platform_enqueueEffects(managers, initPair.b, subscriptions(model));

	return ports ? { ports: ports } : {};
}



// TRACK PRELOADS
//
// This is used by code in elm/browser and elm/http
// to register any HTTP requests that are triggered by init.
//


var _Platform_preload;


function _Platform_registerPreload(url)
{
	_Platform_preload.add(url);
}



// EFFECT MANAGERS


var _Platform_effectManagers = {};


function _Platform_setupEffects(managers, sendToApp)
{
	var ports;

	// setup all necessary effect managers
	for (var key in _Platform_effectManagers)
	{
		var manager = _Platform_effectManagers[key];

		if (manager.a)
		{
			ports = ports || {};
			ports[key] = manager.a(key, sendToApp);
		}

		managers[key] = _Platform_instantiateManager(manager, sendToApp);
	}

	return ports;
}


function _Platform_createManager(init, onEffects, onSelfMsg, cmdMap, subMap)
{
	return {
		b: init,
		c: onEffects,
		d: onSelfMsg,
		e: cmdMap,
		f: subMap
	};
}


function _Platform_instantiateManager(info, sendToApp)
{
	var router = {
		g: sendToApp,
		h: undefined
	};

	var onEffects = info.c;
	var onSelfMsg = info.d;
	var cmdMap = info.e;
	var subMap = info.f;

	function loop(state)
	{
		return A2(_Scheduler_andThen, loop, _Scheduler_receive(function(msg)
		{
			var value = msg.a;

			if (msg.$ === 0)
			{
				return A3(onSelfMsg, router, value, state);
			}

			return cmdMap && subMap
				? A4(onEffects, router, value.i, value.j, state)
				: A3(onEffects, router, cmdMap ? value.i : value.j, state);
		}));
	}

	return router.h = _Scheduler_rawSpawn(A2(_Scheduler_andThen, loop, info.b));
}



// ROUTING


var _Platform_sendToApp = F2(function(router, msg)
{
	return _Scheduler_binding(function(callback)
	{
		router.g(msg);
		callback(_Scheduler_succeed(_Utils_Tuple0));
	});
});


var _Platform_sendToSelf = F2(function(router, msg)
{
	return A2(_Scheduler_send, router.h, {
		$: 0,
		a: msg
	});
});



// BAGS


function _Platform_leaf(home)
{
	return function(value)
	{
		return {
			$: 1,
			k: home,
			l: value
		};
	};
}


function _Platform_batch(list)
{
	return {
		$: 2,
		m: list
	};
}


var _Platform_map = F2(function(tagger, bag)
{
	return {
		$: 3,
		n: tagger,
		o: bag
	}
});



// PIPE BAGS INTO EFFECT MANAGERS
//
// Effects must be queued!
//
// Say your init contains a synchronous command, like Time.now or Time.here
//
//   - This will produce a batch of effects (FX_1)
//   - The synchronous task triggers the subsequent `update` call
//   - This will produce a batch of effects (FX_2)
//
// If we just start dispatching FX_2, subscriptions from FX_2 can be processed
// before subscriptions from FX_1. No good! Earlier versions of this code had
// this problem, leading to these reports:
//
//   https://github.com/elm/core/issues/980
//   https://github.com/elm/core/pull/981
//   https://github.com/elm/compiler/issues/1776
//
// The queue is necessary to avoid ordering issues for synchronous commands.


// Why use true/false here? Why not just check the length of the queue?
// The goal is to detect "are we currently dispatching effects?" If we
// are, we need to bail and let the ongoing while loop handle things.
//
// Now say the queue has 1 element. When we dequeue the final element,
// the queue will be empty, but we are still actively dispatching effects.
// So you could get queue jumping in a really tricky category of cases.
//
var _Platform_effectsQueue = [];
var _Platform_effectsActive = false;


function _Platform_enqueueEffects(managers, cmdBag, subBag)
{
	_Platform_effectsQueue.push({ p: managers, q: cmdBag, r: subBag });

	if (_Platform_effectsActive) return;

	_Platform_effectsActive = true;
	for (var fx; fx = _Platform_effectsQueue.shift(); )
	{
		_Platform_dispatchEffects(fx.p, fx.q, fx.r);
	}
	_Platform_effectsActive = false;
}


function _Platform_dispatchEffects(managers, cmdBag, subBag)
{
	var effectsDict = {};
	_Platform_gatherEffects(true, cmdBag, effectsDict, null);
	_Platform_gatherEffects(false, subBag, effectsDict, null);

	for (var home in managers)
	{
		_Scheduler_rawSend(managers[home], {
			$: 'fx',
			a: effectsDict[home] || { i: _List_Nil, j: _List_Nil }
		});
	}
}


function _Platform_gatherEffects(isCmd, bag, effectsDict, taggers)
{
	switch (bag.$)
	{
		case 1:
			var home = bag.k;
			var effect = _Platform_toEffect(isCmd, home, taggers, bag.l);
			effectsDict[home] = _Platform_insert(isCmd, effect, effectsDict[home]);
			return;

		case 2:
			for (var list = bag.m; list.b; list = list.b) // WHILE_CONS
			{
				_Platform_gatherEffects(isCmd, list.a, effectsDict, taggers);
			}
			return;

		case 3:
			_Platform_gatherEffects(isCmd, bag.o, effectsDict, {
				s: bag.n,
				t: taggers
			});
			return;
	}
}


function _Platform_toEffect(isCmd, home, taggers, value)
{
	function applyTaggers(x)
	{
		for (var temp = taggers; temp; temp = temp.t)
		{
			x = temp.s(x);
		}
		return x;
	}

	var map = isCmd
		? _Platform_effectManagers[home].e
		: _Platform_effectManagers[home].f;

	return A2(map, applyTaggers, value)
}


function _Platform_insert(isCmd, newEffect, effects)
{
	effects = effects || { i: _List_Nil, j: _List_Nil };

	isCmd
		? (effects.i = _List_Cons(newEffect, effects.i))
		: (effects.j = _List_Cons(newEffect, effects.j));

	return effects;
}



// PORTS


function _Platform_checkPortName(name)
{
	if (_Platform_effectManagers[name])
	{
		_Debug_crash(3, name)
	}
}



// OUTGOING PORTS


function _Platform_outgoingPort(name, converter)
{
	_Platform_checkPortName(name);
	_Platform_effectManagers[name] = {
		e: _Platform_outgoingPortMap,
		u: converter,
		a: _Platform_setupOutgoingPort
	};
	return _Platform_leaf(name);
}


var _Platform_outgoingPortMap = F2(function(tagger, value) { return value; });


function _Platform_setupOutgoingPort(name)
{
	var subs = [];
	var converter = _Platform_effectManagers[name].u;

	// CREATE MANAGER

	var init = _Process_sleep(0);

	_Platform_effectManagers[name].b = init;
	_Platform_effectManagers[name].c = F3(function(router, cmdList, state)
	{
		for ( ; cmdList.b; cmdList = cmdList.b) // WHILE_CONS
		{
			// grab a separate reference to subs in case unsubscribe is called
			var currentSubs = subs;
			var value = _Json_unwrap(converter(cmdList.a));
			for (var i = 0; i < currentSubs.length; i++)
			{
				currentSubs[i](value);
			}
		}
		return init;
	});

	// PUBLIC API

	function subscribe(callback)
	{
		subs.push(callback);
	}

	function unsubscribe(callback)
	{
		// copy subs into a new array in case unsubscribe is called within a
		// subscribed callback
		subs = subs.slice();
		var index = subs.indexOf(callback);
		if (index >= 0)
		{
			subs.splice(index, 1);
		}
	}

	return {
		subscribe: subscribe,
		unsubscribe: unsubscribe
	};
}



// INCOMING PORTS


function _Platform_incomingPort(name, converter)
{
	_Platform_checkPortName(name);
	_Platform_effectManagers[name] = {
		f: _Platform_incomingPortMap,
		u: converter,
		a: _Platform_setupIncomingPort
	};
	return _Platform_leaf(name);
}


var _Platform_incomingPortMap = F2(function(tagger, finalTagger)
{
	return function(value)
	{
		return tagger(finalTagger(value));
	};
});


function _Platform_setupIncomingPort(name, sendToApp)
{
	var subs = _List_Nil;
	var converter = _Platform_effectManagers[name].u;

	// CREATE MANAGER

	var init = _Scheduler_succeed(null);

	_Platform_effectManagers[name].b = init;
	_Platform_effectManagers[name].c = F3(function(router, subList, state)
	{
		subs = subList;
		return init;
	});

	// PUBLIC API

	function send(incomingValue)
	{
		var result = A2(_Json_run, converter, _Json_wrap(incomingValue));

		$elm$core$Result$isOk(result) || _Debug_crash(4, name, result.a);

		var value = result.a;
		for (var temp = subs; temp.b; temp = temp.b) // WHILE_CONS
		{
			sendToApp(temp.a(value));
		}
	}

	return { send: send };
}



// EXPORT ELM MODULES
//
// Have DEBUG and PROD versions so that we can (1) give nicer errors in
// debug mode and (2) not pay for the bits needed for that in prod mode.
//


function _Platform_export(exports)
{
	scope['Elm']
		? _Platform_mergeExportsProd(scope['Elm'], exports)
		: scope['Elm'] = exports;
}


function _Platform_mergeExportsProd(obj, exports)
{
	for (var name in exports)
	{
		(name in obj)
			? (name == 'init')
				? _Debug_crash(6)
				: _Platform_mergeExportsProd(obj[name], exports[name])
			: (obj[name] = exports[name]);
	}
}


function _Platform_export_UNUSED(exports)
{
	scope['Elm']
		? _Platform_mergeExportsDebug('Elm', scope['Elm'], exports)
		: scope['Elm'] = exports;
}


function _Platform_mergeExportsDebug(moduleName, obj, exports)
{
	for (var name in exports)
	{
		(name in obj)
			? (name == 'init')
				? _Debug_crash(6, moduleName)
				: _Platform_mergeExportsDebug(moduleName + '.' + name, obj[name], exports[name])
			: (obj[name] = exports[name]);
	}
}




// HELPERS


var _VirtualDom_divertHrefToApp;

var _VirtualDom_doc = typeof document !== 'undefined' ? document : {};


function _VirtualDom_appendChild(parent, child)
{
	parent.appendChild(child);
}

var _VirtualDom_init = F4(function(virtualNode, flagDecoder, debugMetadata, args)
{
	// NOTE: this function needs _Platform_export available to work

	/**/
	var node = args['node'];
	//*/
	/**_UNUSED/
	var node = args && args['node'] ? args['node'] : _Debug_crash(0);
	//*/

	node.parentNode.replaceChild(
		_VirtualDom_render(virtualNode, function() {}),
		node
	);

	return {};
});



// TEXT


function _VirtualDom_text(string)
{
	return {
		$: 0,
		a: string
	};
}



// NODE


var _VirtualDom_nodeNS = F2(function(namespace, tag)
{
	return F2(function(factList, kidList)
	{
		for (var kids = [], descendantsCount = 0; kidList.b; kidList = kidList.b) // WHILE_CONS
		{
			var kid = kidList.a;
			descendantsCount += (kid.b || 0);
			kids.push(kid);
		}
		descendantsCount += kids.length;

		return {
			$: 1,
			c: tag,
			d: _VirtualDom_organizeFacts(factList),
			e: kids,
			f: namespace,
			b: descendantsCount
		};
	});
});


var _VirtualDom_node = _VirtualDom_nodeNS(undefined);



// KEYED NODE


var _VirtualDom_keyedNodeNS = F2(function(namespace, tag)
{
	return F2(function(factList, kidList)
	{
		for (var kids = [], descendantsCount = 0; kidList.b; kidList = kidList.b) // WHILE_CONS
		{
			var kid = kidList.a;
			descendantsCount += (kid.b.b || 0);
			kids.push(kid);
		}
		descendantsCount += kids.length;

		return {
			$: 2,
			c: tag,
			d: _VirtualDom_organizeFacts(factList),
			e: kids,
			f: namespace,
			b: descendantsCount
		};
	});
});


var _VirtualDom_keyedNode = _VirtualDom_keyedNodeNS(undefined);



// CUSTOM


function _VirtualDom_custom(factList, model, render, diff)
{
	return {
		$: 3,
		d: _VirtualDom_organizeFacts(factList),
		g: model,
		h: render,
		i: diff
	};
}



// MAP


var _VirtualDom_map = F2(function(tagger, node)
{
	return {
		$: 4,
		j: tagger,
		k: node,
		b: 1 + (node.b || 0)
	};
});



// LAZY


function _VirtualDom_thunk(refs, thunk)
{
	return {
		$: 5,
		l: refs,
		m: thunk,
		k: undefined
	};
}

var _VirtualDom_lazy = F2(function(func, a)
{
	return _VirtualDom_thunk([func, a], function() {
		return func(a);
	});
});

var _VirtualDom_lazy2 = F3(function(func, a, b)
{
	return _VirtualDom_thunk([func, a, b], function() {
		return A2(func, a, b);
	});
});

var _VirtualDom_lazy3 = F4(function(func, a, b, c)
{
	return _VirtualDom_thunk([func, a, b, c], function() {
		return A3(func, a, b, c);
	});
});

var _VirtualDom_lazy4 = F5(function(func, a, b, c, d)
{
	return _VirtualDom_thunk([func, a, b, c, d], function() {
		return A4(func, a, b, c, d);
	});
});

var _VirtualDom_lazy5 = F6(function(func, a, b, c, d, e)
{
	return _VirtualDom_thunk([func, a, b, c, d, e], function() {
		return A5(func, a, b, c, d, e);
	});
});

var _VirtualDom_lazy6 = F7(function(func, a, b, c, d, e, f)
{
	return _VirtualDom_thunk([func, a, b, c, d, e, f], function() {
		return A6(func, a, b, c, d, e, f);
	});
});

var _VirtualDom_lazy7 = F8(function(func, a, b, c, d, e, f, g)
{
	return _VirtualDom_thunk([func, a, b, c, d, e, f, g], function() {
		return A7(func, a, b, c, d, e, f, g);
	});
});

var _VirtualDom_lazy8 = F9(function(func, a, b, c, d, e, f, g, h)
{
	return _VirtualDom_thunk([func, a, b, c, d, e, f, g, h], function() {
		return A8(func, a, b, c, d, e, f, g, h);
	});
});



// FACTS


var _VirtualDom_on = F2(function(key, handler)
{
	return {
		$: 'a0',
		n: key,
		o: handler
	};
});
var _VirtualDom_style = F2(function(key, value)
{
	return {
		$: 'a1',
		n: key,
		o: value
	};
});
var _VirtualDom_property = F2(function(key, value)
{
	return {
		$: 'a2',
		n: key,
		o: value
	};
});
var _VirtualDom_attribute = F2(function(key, value)
{
	return {
		$: 'a3',
		n: key,
		o: value
	};
});
var _VirtualDom_attributeNS = F3(function(namespace, key, value)
{
	return {
		$: 'a4',
		n: key,
		o: { f: namespace, o: value }
	};
});



// XSS ATTACK VECTOR CHECKS
//
// For some reason, tabs can appear in href protocols and it still works.
// So '\tjava\tSCRIPT:alert("!!!")' and 'javascript:alert("!!!")' are the same
// in practice. That is why _VirtualDom_RE_js and _VirtualDom_RE_js_html look
// so freaky.
//
// Pulling the regular expressions out to the top level gives a slight speed
// boost in small benchmarks (4-10%) but hoisting values to reduce allocation
// can be unpredictable in large programs where JIT may have a harder time with
// functions are not fully self-contained. The benefit is more that the js and
// js_html ones are so weird that I prefer to see them near each other.


var _VirtualDom_RE_script = /^script$/i;
var _VirtualDom_RE_on_formAction = /^(on|formAction$)/i;
var _VirtualDom_RE_js = /^\s*j\s*a\s*v\s*a\s*s\s*c\s*r\s*i\s*p\s*t\s*:/i;
var _VirtualDom_RE_js_html = /^\s*(j\s*a\s*v\s*a\s*s\s*c\s*r\s*i\s*p\s*t\s*:|d\s*a\s*t\s*a\s*:\s*t\s*e\s*x\s*t\s*\/\s*h\s*t\s*m\s*l\s*(,|;))/i;


function _VirtualDom_noScript(tag)
{
	return _VirtualDom_RE_script.test(tag) ? 'p' : tag;
}

function _VirtualDom_noOnOrFormAction(key)
{
	return _VirtualDom_RE_on_formAction.test(key) ? 'data-' + key : key;
}

function _VirtualDom_noInnerHtmlOrFormAction(key)
{
	return key == 'innerHTML' || key == 'formAction' ? 'data-' + key : key;
}

function _VirtualDom_noJavaScriptUri(value)
{
	return _VirtualDom_RE_js.test(value)
		? /**/''//*//**_UNUSED/'javascript:alert("This is an XSS vector. Please use ports or web components instead.")'//*/
		: value;
}

function _VirtualDom_noJavaScriptOrHtmlUri(value)
{
	return _VirtualDom_RE_js_html.test(value)
		? /**/''//*//**_UNUSED/'javascript:alert("This is an XSS vector. Please use ports or web components instead.")'//*/
		: value;
}

function _VirtualDom_noJavaScriptOrHtmlJson(value)
{
	return (typeof _Json_unwrap(value) === 'string' && _VirtualDom_RE_js_html.test(_Json_unwrap(value)))
		? _Json_wrap(
			/**/''//*//**_UNUSED/'javascript:alert("This is an XSS vector. Please use ports or web components instead.")'//*/
		) : value;
}



// MAP FACTS


var _VirtualDom_mapAttribute = F2(function(func, attr)
{
	return (attr.$ === 'a0')
		? A2(_VirtualDom_on, attr.n, _VirtualDom_mapHandler(func, attr.o))
		: attr;
});

function _VirtualDom_mapHandler(func, handler)
{
	var tag = $elm$virtual_dom$VirtualDom$toHandlerInt(handler);

	// 0 = Normal
	// 1 = MayStopPropagation
	// 2 = MayPreventDefault
	// 3 = Custom

	return {
		$: handler.$,
		a:
			!tag
				? A2($elm$json$Json$Decode$map, func, handler.a)
				:
			A3($elm$json$Json$Decode$map2,
				tag < 3
					? _VirtualDom_mapEventTuple
					: _VirtualDom_mapEventRecord,
				$elm$json$Json$Decode$succeed(func),
				handler.a
			)
	};
}

var _VirtualDom_mapEventTuple = F2(function(func, tuple)
{
	return _Utils_Tuple2(func(tuple.a), tuple.b);
});

var _VirtualDom_mapEventRecord = F2(function(func, record)
{
	return {
		b5: func(record.b5),
		bm: record.bm,
		bl: record.bl
	}
});



// ORGANIZE FACTS


function _VirtualDom_organizeFacts(factList)
{
	for (var facts = {}; factList.b; factList = factList.b) // WHILE_CONS
	{
		var entry = factList.a;

		var tag = entry.$;
		var key = entry.n;
		var value = entry.o;

		if (tag === 'a2')
		{
			(key === 'className')
				? _VirtualDom_addClass(facts, key, _Json_unwrap(value))
				: facts[key] = _Json_unwrap(value);

			continue;
		}

		var subFacts = facts[tag] || (facts[tag] = {});
		(tag === 'a3' && key === 'class')
			? _VirtualDom_addClass(subFacts, key, value)
			: subFacts[key] = value;
	}

	return facts;
}

function _VirtualDom_addClass(object, key, newClass)
{
	var classes = object[key];
	object[key] = classes ? classes + ' ' + newClass : newClass;
}



// RENDER


function _VirtualDom_render(vNode, eventNode)
{
	var tag = vNode.$;

	if (tag === 5)
	{
		return _VirtualDom_render(vNode.k || (vNode.k = vNode.m()), eventNode);
	}

	if (tag === 0)
	{
		return _VirtualDom_doc.createTextNode(vNode.a);
	}

	if (tag === 4)
	{
		var subNode = vNode.k;
		var tagger = vNode.j;

		while (subNode.$ === 4)
		{
			typeof tagger !== 'object'
				? tagger = [tagger, subNode.j]
				: tagger.push(subNode.j);

			subNode = subNode.k;
		}

		var subEventRoot = { j: tagger, p: eventNode };
		var domNode = _VirtualDom_render(subNode, subEventRoot);
		domNode.elm_event_node_ref = subEventRoot;
		return domNode;
	}

	if (tag === 3)
	{
		var domNode = vNode.h(vNode.g);
		_VirtualDom_applyFacts(domNode, eventNode, vNode.d);
		return domNode;
	}

	// at this point `tag` must be 1 or 2

	var domNode = vNode.f
		? _VirtualDom_doc.createElementNS(vNode.f, vNode.c)
		: _VirtualDom_doc.createElement(vNode.c);

	if (_VirtualDom_divertHrefToApp && vNode.c == 'a')
	{
		domNode.addEventListener('click', _VirtualDom_divertHrefToApp(domNode));
	}

	_VirtualDom_applyFacts(domNode, eventNode, vNode.d);

	for (var kids = vNode.e, i = 0; i < kids.length; i++)
	{
		_VirtualDom_appendChild(domNode, _VirtualDom_render(tag === 1 ? kids[i] : kids[i].b, eventNode));
	}

	return domNode;
}



// APPLY FACTS


function _VirtualDom_applyFacts(domNode, eventNode, facts)
{
	for (var key in facts)
	{
		var value = facts[key];

		key === 'a1'
			? _VirtualDom_applyStyles(domNode, value)
			:
		key === 'a0'
			? _VirtualDom_applyEvents(domNode, eventNode, value)
			:
		key === 'a3'
			? _VirtualDom_applyAttrs(domNode, value)
			:
		key === 'a4'
			? _VirtualDom_applyAttrsNS(domNode, value)
			:
		((key !== 'value' && key !== 'checked') || domNode[key] !== value) && (domNode[key] = value);
	}
}



// APPLY STYLES


function _VirtualDom_applyStyles(domNode, styles)
{
	var domNodeStyle = domNode.style;

	for (var key in styles)
	{
		domNodeStyle[key] = styles[key];
	}
}



// APPLY ATTRS


function _VirtualDom_applyAttrs(domNode, attrs)
{
	for (var key in attrs)
	{
		var value = attrs[key];
		typeof value !== 'undefined'
			? domNode.setAttribute(key, value)
			: domNode.removeAttribute(key);
	}
}



// APPLY NAMESPACED ATTRS


function _VirtualDom_applyAttrsNS(domNode, nsAttrs)
{
	for (var key in nsAttrs)
	{
		var pair = nsAttrs[key];
		var namespace = pair.f;
		var value = pair.o;

		typeof value !== 'undefined'
			? domNode.setAttributeNS(namespace, key, value)
			: domNode.removeAttributeNS(namespace, key);
	}
}



// APPLY EVENTS


function _VirtualDom_applyEvents(domNode, eventNode, events)
{
	var allCallbacks = domNode.elmFs || (domNode.elmFs = {});

	for (var key in events)
	{
		var newHandler = events[key];
		var oldCallback = allCallbacks[key];

		if (!newHandler)
		{
			domNode.removeEventListener(key, oldCallback);
			allCallbacks[key] = undefined;
			continue;
		}

		if (oldCallback)
		{
			var oldHandler = oldCallback.q;
			if (oldHandler.$ === newHandler.$)
			{
				oldCallback.q = newHandler;
				continue;
			}
			domNode.removeEventListener(key, oldCallback);
		}

		oldCallback = _VirtualDom_makeCallback(eventNode, newHandler);
		domNode.addEventListener(key, oldCallback,
			_VirtualDom_passiveSupported
			&& { passive: $elm$virtual_dom$VirtualDom$toHandlerInt(newHandler) < 2 }
		);
		allCallbacks[key] = oldCallback;
	}
}



// PASSIVE EVENTS


var _VirtualDom_passiveSupported;

try
{
	window.addEventListener('t', null, Object.defineProperty({}, 'passive', {
		get: function() { _VirtualDom_passiveSupported = true; }
	}));
}
catch(e) {}



// EVENT HANDLERS


function _VirtualDom_makeCallback(eventNode, initialHandler)
{
	function callback(event)
	{
		var handler = callback.q;
		var result = _Json_runHelp(handler.a, event);

		if (!$elm$core$Result$isOk(result))
		{
			return;
		}

		var tag = $elm$virtual_dom$VirtualDom$toHandlerInt(handler);

		// 0 = Normal
		// 1 = MayStopPropagation
		// 2 = MayPreventDefault
		// 3 = Custom

		var value = result.a;
		var message = !tag ? value : tag < 3 ? value.a : value.b5;
		var stopPropagation = tag == 1 ? value.b : tag == 3 && value.bm;
		var currentEventNode = (
			stopPropagation && event.stopPropagation(),
			(tag == 2 ? value.b : tag == 3 && value.bl) && event.preventDefault(),
			eventNode
		);
		var tagger;
		var i;
		while (tagger = currentEventNode.j)
		{
			if (typeof tagger == 'function')
			{
				message = tagger(message);
			}
			else
			{
				for (var i = tagger.length; i--; )
				{
					message = tagger[i](message);
				}
			}
			currentEventNode = currentEventNode.p;
		}
		currentEventNode(message, stopPropagation); // stopPropagation implies isSync
	}

	callback.q = initialHandler;

	return callback;
}

function _VirtualDom_equalEvents(x, y)
{
	return x.$ == y.$ && _Json_equality(x.a, y.a);
}



// DIFF


// TODO: Should we do patches like in iOS?
//
// type Patch
//   = At Int Patch
//   | Batch (List Patch)
//   | Change ...
//
// How could it not be better?
//
function _VirtualDom_diff(x, y)
{
	var patches = [];
	_VirtualDom_diffHelp(x, y, patches, 0);
	return patches;
}


function _VirtualDom_pushPatch(patches, type, index, data)
{
	var patch = {
		$: type,
		r: index,
		s: data,
		t: undefined,
		u: undefined
	};
	patches.push(patch);
	return patch;
}


function _VirtualDom_diffHelp(x, y, patches, index)
{
	if (x === y)
	{
		return;
	}

	var xType = x.$;
	var yType = y.$;

	// Bail if you run into different types of nodes. Implies that the
	// structure has changed significantly and it's not worth a diff.
	if (xType !== yType)
	{
		if (xType === 1 && yType === 2)
		{
			y = _VirtualDom_dekey(y);
			yType = 1;
		}
		else
		{
			_VirtualDom_pushPatch(patches, 0, index, y);
			return;
		}
	}

	// Now we know that both nodes are the same $.
	switch (yType)
	{
		case 5:
			var xRefs = x.l;
			var yRefs = y.l;
			var i = xRefs.length;
			var same = i === yRefs.length;
			while (same && i--)
			{
				same = xRefs[i] === yRefs[i];
			}
			if (same)
			{
				y.k = x.k;
				return;
			}
			y.k = y.m();
			var subPatches = [];
			_VirtualDom_diffHelp(x.k, y.k, subPatches, 0);
			subPatches.length > 0 && _VirtualDom_pushPatch(patches, 1, index, subPatches);
			return;

		case 4:
			// gather nested taggers
			var xTaggers = x.j;
			var yTaggers = y.j;
			var nesting = false;

			var xSubNode = x.k;
			while (xSubNode.$ === 4)
			{
				nesting = true;

				typeof xTaggers !== 'object'
					? xTaggers = [xTaggers, xSubNode.j]
					: xTaggers.push(xSubNode.j);

				xSubNode = xSubNode.k;
			}

			var ySubNode = y.k;
			while (ySubNode.$ === 4)
			{
				nesting = true;

				typeof yTaggers !== 'object'
					? yTaggers = [yTaggers, ySubNode.j]
					: yTaggers.push(ySubNode.j);

				ySubNode = ySubNode.k;
			}

			// Just bail if different numbers of taggers. This implies the
			// structure of the virtual DOM has changed.
			if (nesting && xTaggers.length !== yTaggers.length)
			{
				_VirtualDom_pushPatch(patches, 0, index, y);
				return;
			}

			// check if taggers are "the same"
			if (nesting ? !_VirtualDom_pairwiseRefEqual(xTaggers, yTaggers) : xTaggers !== yTaggers)
			{
				_VirtualDom_pushPatch(patches, 2, index, yTaggers);
			}

			// diff everything below the taggers
			_VirtualDom_diffHelp(xSubNode, ySubNode, patches, index + 1);
			return;

		case 0:
			if (x.a !== y.a)
			{
				_VirtualDom_pushPatch(patches, 3, index, y.a);
			}
			return;

		case 1:
			_VirtualDom_diffNodes(x, y, patches, index, _VirtualDom_diffKids);
			return;

		case 2:
			_VirtualDom_diffNodes(x, y, patches, index, _VirtualDom_diffKeyedKids);
			return;

		case 3:
			if (x.h !== y.h)
			{
				_VirtualDom_pushPatch(patches, 0, index, y);
				return;
			}

			var factsDiff = _VirtualDom_diffFacts(x.d, y.d);
			factsDiff && _VirtualDom_pushPatch(patches, 4, index, factsDiff);

			var patch = y.i(x.g, y.g);
			patch && _VirtualDom_pushPatch(patches, 5, index, patch);

			return;
	}
}

// assumes the incoming arrays are the same length
function _VirtualDom_pairwiseRefEqual(as, bs)
{
	for (var i = 0; i < as.length; i++)
	{
		if (as[i] !== bs[i])
		{
			return false;
		}
	}

	return true;
}

function _VirtualDom_diffNodes(x, y, patches, index, diffKids)
{
	// Bail if obvious indicators have changed. Implies more serious
	// structural changes such that it's not worth it to diff.
	if (x.c !== y.c || x.f !== y.f)
	{
		_VirtualDom_pushPatch(patches, 0, index, y);
		return;
	}

	var factsDiff = _VirtualDom_diffFacts(x.d, y.d);
	factsDiff && _VirtualDom_pushPatch(patches, 4, index, factsDiff);

	diffKids(x, y, patches, index);
}



// DIFF FACTS


// TODO Instead of creating a new diff object, it's possible to just test if
// there *is* a diff. During the actual patch, do the diff again and make the
// modifications directly. This way, there's no new allocations. Worth it?
function _VirtualDom_diffFacts(x, y, category)
{
	var diff;

	// look for changes and removals
	for (var xKey in x)
	{
		if (xKey === 'a1' || xKey === 'a0' || xKey === 'a3' || xKey === 'a4')
		{
			var subDiff = _VirtualDom_diffFacts(x[xKey], y[xKey] || {}, xKey);
			if (subDiff)
			{
				diff = diff || {};
				diff[xKey] = subDiff;
			}
			continue;
		}

		// remove if not in the new facts
		if (!(xKey in y))
		{
			diff = diff || {};
			diff[xKey] =
				!category
					? (typeof x[xKey] === 'string' ? '' : null)
					:
				(category === 'a1')
					? ''
					:
				(category === 'a0' || category === 'a3')
					? undefined
					:
				{ f: x[xKey].f, o: undefined };

			continue;
		}

		var xValue = x[xKey];
		var yValue = y[xKey];

		// reference equal, so don't worry about it
		if (xValue === yValue && xKey !== 'value' && xKey !== 'checked'
			|| category === 'a0' && _VirtualDom_equalEvents(xValue, yValue))
		{
			continue;
		}

		diff = diff || {};
		diff[xKey] = yValue;
	}

	// add new stuff
	for (var yKey in y)
	{
		if (!(yKey in x))
		{
			diff = diff || {};
			diff[yKey] = y[yKey];
		}
	}

	return diff;
}



// DIFF KIDS


function _VirtualDom_diffKids(xParent, yParent, patches, index)
{
	var xKids = xParent.e;
	var yKids = yParent.e;

	var xLen = xKids.length;
	var yLen = yKids.length;

	// FIGURE OUT IF THERE ARE INSERTS OR REMOVALS

	if (xLen > yLen)
	{
		_VirtualDom_pushPatch(patches, 6, index, {
			v: yLen,
			i: xLen - yLen
		});
	}
	else if (xLen < yLen)
	{
		_VirtualDom_pushPatch(patches, 7, index, {
			v: xLen,
			e: yKids
		});
	}

	// PAIRWISE DIFF EVERYTHING ELSE

	for (var minLen = xLen < yLen ? xLen : yLen, i = 0; i < minLen; i++)
	{
		var xKid = xKids[i];
		_VirtualDom_diffHelp(xKid, yKids[i], patches, ++index);
		index += xKid.b || 0;
	}
}



// KEYED DIFF


function _VirtualDom_diffKeyedKids(xParent, yParent, patches, rootIndex)
{
	var localPatches = [];

	var changes = {}; // Dict String Entry
	var inserts = []; // Array { index : Int, entry : Entry }
	// type Entry = { tag : String, vnode : VNode, index : Int, data : _ }

	var xKids = xParent.e;
	var yKids = yParent.e;
	var xLen = xKids.length;
	var yLen = yKids.length;
	var xIndex = 0;
	var yIndex = 0;

	var index = rootIndex;

	while (xIndex < xLen && yIndex < yLen)
	{
		var x = xKids[xIndex];
		var y = yKids[yIndex];

		var xKey = x.a;
		var yKey = y.a;
		var xNode = x.b;
		var yNode = y.b;

		var newMatch = undefined;
		var oldMatch = undefined;

		// check if keys match

		if (xKey === yKey)
		{
			index++;
			_VirtualDom_diffHelp(xNode, yNode, localPatches, index);
			index += xNode.b || 0;

			xIndex++;
			yIndex++;
			continue;
		}

		// look ahead 1 to detect insertions and removals.

		var xNext = xKids[xIndex + 1];
		var yNext = yKids[yIndex + 1];

		if (xNext)
		{
			var xNextKey = xNext.a;
			var xNextNode = xNext.b;
			oldMatch = yKey === xNextKey;
		}

		if (yNext)
		{
			var yNextKey = yNext.a;
			var yNextNode = yNext.b;
			newMatch = xKey === yNextKey;
		}


		// swap x and y
		if (newMatch && oldMatch)
		{
			index++;
			_VirtualDom_diffHelp(xNode, yNextNode, localPatches, index);
			_VirtualDom_insertNode(changes, localPatches, xKey, yNode, yIndex, inserts);
			index += xNode.b || 0;

			index++;
			_VirtualDom_removeNode(changes, localPatches, xKey, xNextNode, index);
			index += xNextNode.b || 0;

			xIndex += 2;
			yIndex += 2;
			continue;
		}

		// insert y
		if (newMatch)
		{
			index++;
			_VirtualDom_insertNode(changes, localPatches, yKey, yNode, yIndex, inserts);
			_VirtualDom_diffHelp(xNode, yNextNode, localPatches, index);
			index += xNode.b || 0;

			xIndex += 1;
			yIndex += 2;
			continue;
		}

		// remove x
		if (oldMatch)
		{
			index++;
			_VirtualDom_removeNode(changes, localPatches, xKey, xNode, index);
			index += xNode.b || 0;

			index++;
			_VirtualDom_diffHelp(xNextNode, yNode, localPatches, index);
			index += xNextNode.b || 0;

			xIndex += 2;
			yIndex += 1;
			continue;
		}

		// remove x, insert y
		if (xNext && xNextKey === yNextKey)
		{
			index++;
			_VirtualDom_removeNode(changes, localPatches, xKey, xNode, index);
			_VirtualDom_insertNode(changes, localPatches, yKey, yNode, yIndex, inserts);
			index += xNode.b || 0;

			index++;
			_VirtualDom_diffHelp(xNextNode, yNextNode, localPatches, index);
			index += xNextNode.b || 0;

			xIndex += 2;
			yIndex += 2;
			continue;
		}

		break;
	}

	// eat up any remaining nodes with removeNode and insertNode

	while (xIndex < xLen)
	{
		index++;
		var x = xKids[xIndex];
		var xNode = x.b;
		_VirtualDom_removeNode(changes, localPatches, x.a, xNode, index);
		index += xNode.b || 0;
		xIndex++;
	}

	while (yIndex < yLen)
	{
		var endInserts = endInserts || [];
		var y = yKids[yIndex];
		_VirtualDom_insertNode(changes, localPatches, y.a, y.b, undefined, endInserts);
		yIndex++;
	}

	if (localPatches.length > 0 || inserts.length > 0 || endInserts)
	{
		_VirtualDom_pushPatch(patches, 8, rootIndex, {
			w: localPatches,
			x: inserts,
			y: endInserts
		});
	}
}



// CHANGES FROM KEYED DIFF


var _VirtualDom_POSTFIX = '_elmW6BL';


function _VirtualDom_insertNode(changes, localPatches, key, vnode, yIndex, inserts)
{
	var entry = changes[key];

	// never seen this key before
	if (!entry)
	{
		entry = {
			c: 0,
			z: vnode,
			r: yIndex,
			s: undefined
		};

		inserts.push({ r: yIndex, A: entry });
		changes[key] = entry;

		return;
	}

	// this key was removed earlier, a match!
	if (entry.c === 1)
	{
		inserts.push({ r: yIndex, A: entry });

		entry.c = 2;
		var subPatches = [];
		_VirtualDom_diffHelp(entry.z, vnode, subPatches, entry.r);
		entry.r = yIndex;
		entry.s.s = {
			w: subPatches,
			A: entry
		};

		return;
	}

	// this key has already been inserted or moved, a duplicate!
	_VirtualDom_insertNode(changes, localPatches, key + _VirtualDom_POSTFIX, vnode, yIndex, inserts);
}


function _VirtualDom_removeNode(changes, localPatches, key, vnode, index)
{
	var entry = changes[key];

	// never seen this key before
	if (!entry)
	{
		var patch = _VirtualDom_pushPatch(localPatches, 9, index, undefined);

		changes[key] = {
			c: 1,
			z: vnode,
			r: index,
			s: patch
		};

		return;
	}

	// this key was inserted earlier, a match!
	if (entry.c === 0)
	{
		entry.c = 2;
		var subPatches = [];
		_VirtualDom_diffHelp(vnode, entry.z, subPatches, index);

		_VirtualDom_pushPatch(localPatches, 9, index, {
			w: subPatches,
			A: entry
		});

		return;
	}

	// this key has already been removed or moved, a duplicate!
	_VirtualDom_removeNode(changes, localPatches, key + _VirtualDom_POSTFIX, vnode, index);
}



// ADD DOM NODES
//
// Each DOM node has an "index" assigned in order of traversal. It is important
// to minimize our crawl over the actual DOM, so these indexes (along with the
// descendantsCount of virtual nodes) let us skip touching entire subtrees of
// the DOM if we know there are no patches there.


function _VirtualDom_addDomNodes(domNode, vNode, patches, eventNode)
{
	_VirtualDom_addDomNodesHelp(domNode, vNode, patches, 0, 0, vNode.b, eventNode);
}


// assumes `patches` is non-empty and indexes increase monotonically.
function _VirtualDom_addDomNodesHelp(domNode, vNode, patches, i, low, high, eventNode)
{
	var patch = patches[i];
	var index = patch.r;

	while (index === low)
	{
		var patchType = patch.$;

		if (patchType === 1)
		{
			_VirtualDom_addDomNodes(domNode, vNode.k, patch.s, eventNode);
		}
		else if (patchType === 8)
		{
			patch.t = domNode;
			patch.u = eventNode;

			var subPatches = patch.s.w;
			if (subPatches.length > 0)
			{
				_VirtualDom_addDomNodesHelp(domNode, vNode, subPatches, 0, low, high, eventNode);
			}
		}
		else if (patchType === 9)
		{
			patch.t = domNode;
			patch.u = eventNode;

			var data = patch.s;
			if (data)
			{
				data.A.s = domNode;
				var subPatches = data.w;
				if (subPatches.length > 0)
				{
					_VirtualDom_addDomNodesHelp(domNode, vNode, subPatches, 0, low, high, eventNode);
				}
			}
		}
		else
		{
			patch.t = domNode;
			patch.u = eventNode;
		}

		i++;

		if (!(patch = patches[i]) || (index = patch.r) > high)
		{
			return i;
		}
	}

	var tag = vNode.$;

	if (tag === 4)
	{
		var subNode = vNode.k;

		while (subNode.$ === 4)
		{
			subNode = subNode.k;
		}

		return _VirtualDom_addDomNodesHelp(domNode, subNode, patches, i, low + 1, high, domNode.elm_event_node_ref);
	}

	// tag must be 1 or 2 at this point

	var vKids = vNode.e;
	var childNodes = domNode.childNodes;
	for (var j = 0; j < vKids.length; j++)
	{
		low++;
		var vKid = tag === 1 ? vKids[j] : vKids[j].b;
		var nextLow = low + (vKid.b || 0);
		if (low <= index && index <= nextLow)
		{
			i = _VirtualDom_addDomNodesHelp(childNodes[j], vKid, patches, i, low, nextLow, eventNode);
			if (!(patch = patches[i]) || (index = patch.r) > high)
			{
				return i;
			}
		}
		low = nextLow;
	}
	return i;
}



// APPLY PATCHES


function _VirtualDom_applyPatches(rootDomNode, oldVirtualNode, patches, eventNode)
{
	if (patches.length === 0)
	{
		return rootDomNode;
	}

	_VirtualDom_addDomNodes(rootDomNode, oldVirtualNode, patches, eventNode);
	return _VirtualDom_applyPatchesHelp(rootDomNode, patches);
}

function _VirtualDom_applyPatchesHelp(rootDomNode, patches)
{
	for (var i = 0; i < patches.length; i++)
	{
		var patch = patches[i];
		var localDomNode = patch.t
		var newNode = _VirtualDom_applyPatch(localDomNode, patch);
		if (localDomNode === rootDomNode)
		{
			rootDomNode = newNode;
		}
	}
	return rootDomNode;
}

function _VirtualDom_applyPatch(domNode, patch)
{
	switch (patch.$)
	{
		case 0:
			return _VirtualDom_applyPatchRedraw(domNode, patch.s, patch.u);

		case 4:
			_VirtualDom_applyFacts(domNode, patch.u, patch.s);
			return domNode;

		case 3:
			domNode.replaceData(0, domNode.length, patch.s);
			return domNode;

		case 1:
			return _VirtualDom_applyPatchesHelp(domNode, patch.s);

		case 2:
			if (domNode.elm_event_node_ref)
			{
				domNode.elm_event_node_ref.j = patch.s;
			}
			else
			{
				domNode.elm_event_node_ref = { j: patch.s, p: patch.u };
			}
			return domNode;

		case 6:
			var data = patch.s;
			for (var i = 0; i < data.i; i++)
			{
				domNode.removeChild(domNode.childNodes[data.v]);
			}
			return domNode;

		case 7:
			var data = patch.s;
			var kids = data.e;
			var i = data.v;
			var theEnd = domNode.childNodes[i];
			for (; i < kids.length; i++)
			{
				domNode.insertBefore(_VirtualDom_render(kids[i], patch.u), theEnd);
			}
			return domNode;

		case 9:
			var data = patch.s;
			if (!data)
			{
				domNode.parentNode.removeChild(domNode);
				return domNode;
			}
			var entry = data.A;
			if (typeof entry.r !== 'undefined')
			{
				domNode.parentNode.removeChild(domNode);
			}
			entry.s = _VirtualDom_applyPatchesHelp(domNode, data.w);
			return domNode;

		case 8:
			return _VirtualDom_applyPatchReorder(domNode, patch);

		case 5:
			return patch.s(domNode);

		default:
			_Debug_crash(10); // 'Ran into an unknown patch!'
	}
}


function _VirtualDom_applyPatchRedraw(domNode, vNode, eventNode)
{
	var parentNode = domNode.parentNode;
	var newNode = _VirtualDom_render(vNode, eventNode);

	if (!newNode.elm_event_node_ref)
	{
		newNode.elm_event_node_ref = domNode.elm_event_node_ref;
	}

	if (parentNode && newNode !== domNode)
	{
		parentNode.replaceChild(newNode, domNode);
	}
	return newNode;
}


function _VirtualDom_applyPatchReorder(domNode, patch)
{
	var data = patch.s;

	// remove end inserts
	var frag = _VirtualDom_applyPatchReorderEndInsertsHelp(data.y, patch);

	// removals
	domNode = _VirtualDom_applyPatchesHelp(domNode, data.w);

	// inserts
	var inserts = data.x;
	for (var i = 0; i < inserts.length; i++)
	{
		var insert = inserts[i];
		var entry = insert.A;
		var node = entry.c === 2
			? entry.s
			: _VirtualDom_render(entry.z, patch.u);
		domNode.insertBefore(node, domNode.childNodes[insert.r]);
	}

	// add end inserts
	if (frag)
	{
		_VirtualDom_appendChild(domNode, frag);
	}

	return domNode;
}


function _VirtualDom_applyPatchReorderEndInsertsHelp(endInserts, patch)
{
	if (!endInserts)
	{
		return;
	}

	var frag = _VirtualDom_doc.createDocumentFragment();
	for (var i = 0; i < endInserts.length; i++)
	{
		var insert = endInserts[i];
		var entry = insert.A;
		_VirtualDom_appendChild(frag, entry.c === 2
			? entry.s
			: _VirtualDom_render(entry.z, patch.u)
		);
	}
	return frag;
}


function _VirtualDom_virtualize(node)
{
	// TEXT NODES

	if (node.nodeType === 3)
	{
		return _VirtualDom_text(node.textContent);
	}


	// WEIRD NODES

	if (node.nodeType !== 1)
	{
		return _VirtualDom_text('');
	}


	// ELEMENT NODES

	var attrList = _List_Nil;
	var attrs = node.attributes;
	for (var i = attrs.length; i--; )
	{
		var attr = attrs[i];
		var name = attr.name;
		var value = attr.value;
		attrList = _List_Cons( A2(_VirtualDom_attribute, name, value), attrList );
	}

	var tag = node.tagName.toLowerCase();
	var kidList = _List_Nil;
	var kids = node.childNodes;

	for (var i = kids.length; i--; )
	{
		kidList = _List_Cons(_VirtualDom_virtualize(kids[i]), kidList);
	}
	return A3(_VirtualDom_node, tag, attrList, kidList);
}

function _VirtualDom_dekey(keyedNode)
{
	var keyedKids = keyedNode.e;
	var len = keyedKids.length;
	var kids = new Array(len);
	for (var i = 0; i < len; i++)
	{
		kids[i] = keyedKids[i].b;
	}

	return {
		$: 1,
		c: keyedNode.c,
		d: keyedNode.d,
		e: kids,
		f: keyedNode.f,
		b: keyedNode.b
	};
}



var _Bitwise_and = F2(function(a, b)
{
	return a & b;
});

var _Bitwise_or = F2(function(a, b)
{
	return a | b;
});

var _Bitwise_xor = F2(function(a, b)
{
	return a ^ b;
});

function _Bitwise_complement(a)
{
	return ~a;
};

var _Bitwise_shiftLeftBy = F2(function(offset, a)
{
	return a << offset;
});

var _Bitwise_shiftRightBy = F2(function(offset, a)
{
	return a >> offset;
});

var _Bitwise_shiftRightZfBy = F2(function(offset, a)
{
	return a >>> offset;
});




// ELEMENT


var _Debugger_element;

var _Browser_element = _Debugger_element || F4(function(impl, flagDecoder, debugMetadata, args)
{
	return _Platform_initialize(
		flagDecoder,
		args,
		impl.bX,
		impl.b3,
		impl.ca,
		function(sendToApp, initialModel) {
			var view = impl.bZ;
			/**/
			var domNode = args['node'];
			//*/
			/**_UNUSED/
			var domNode = args && args['node'] ? args['node'] : _Debug_crash(0);
			//*/
			var currNode = _VirtualDom_virtualize(domNode);

			return _Browser_makeAnimator(initialModel, function(model)
			{
				var nextNode = view(model);
				var patches = _VirtualDom_diff(currNode, nextNode);
				domNode = _VirtualDom_applyPatches(domNode, currNode, patches, sendToApp);
				currNode = nextNode;
			});
		}
	);
});



// DOCUMENT


var _Debugger_document;

var _Browser_document = _Debugger_document || F4(function(impl, flagDecoder, debugMetadata, args)
{
	return _Platform_initialize(
		flagDecoder,
		args,
		impl.bX,
		impl.b3,
		impl.ca,
		function(sendToApp, initialModel) {
			var divertHrefToApp = impl.bd && impl.bd(sendToApp)
			var view = impl.bZ;
			var title = _VirtualDom_doc.title;
			var bodyNode = _VirtualDom_doc.body;
			var currNode = _VirtualDom_virtualize(bodyNode);
			return _Browser_makeAnimator(initialModel, function(model)
			{
				_VirtualDom_divertHrefToApp = divertHrefToApp;
				var doc = view(model);
				var nextNode = _VirtualDom_node('body')(_List_Nil)(doc.bV);
				var patches = _VirtualDom_diff(currNode, nextNode);
				bodyNode = _VirtualDom_applyPatches(bodyNode, currNode, patches, sendToApp);
				currNode = nextNode;
				_VirtualDom_divertHrefToApp = 0;
				(title !== doc.b$) && (_VirtualDom_doc.title = title = doc.b$);
			});
		}
	);
});



// ANIMATION


var _Browser_cancelAnimationFrame =
	typeof cancelAnimationFrame !== 'undefined'
		? cancelAnimationFrame
		: function(id) { clearTimeout(id); };

var _Browser_requestAnimationFrame =
	typeof requestAnimationFrame !== 'undefined'
		? requestAnimationFrame
		: function(callback) { return setTimeout(callback, 1000 / 60); };


function _Browser_makeAnimator(model, draw)
{
	draw(model);

	var state = 0;

	function updateIfNeeded()
	{
		state = state === 1
			? 0
			: ( _Browser_requestAnimationFrame(updateIfNeeded), draw(model), 1 );
	}

	return function(nextModel, isSync)
	{
		model = nextModel;

		isSync
			? ( draw(model),
				state === 2 && (state = 1)
				)
			: ( state === 0 && _Browser_requestAnimationFrame(updateIfNeeded),
				state = 2
				);
	};
}



// APPLICATION


function _Browser_application(impl)
{
	var onUrlChange = impl.b6;
	var onUrlRequest = impl.b7;
	var key = function() { key.a(onUrlChange(_Browser_getUrl())); };

	return _Browser_document({
		bd: function(sendToApp)
		{
			key.a = sendToApp;
			_Browser_window.addEventListener('popstate', key);
			_Browser_window.navigator.userAgent.indexOf('Trident') < 0 || _Browser_window.addEventListener('hashchange', key);

			return F2(function(domNode, event)
			{
				if (!event.ctrlKey && !event.metaKey && !event.shiftKey && event.button < 1 && !domNode.target && !domNode.hasAttribute('download'))
				{
					event.preventDefault();
					var href = domNode.href;
					var curr = _Browser_getUrl();
					var next = $elm$url$Url$fromString(href).a;
					sendToApp(onUrlRequest(
						(next
							&& curr.bO === next.bO
							&& curr.bs === next.bs
							&& curr.bB.a === next.bB.a
						)
							? $elm$browser$Browser$Internal(next)
							: $elm$browser$Browser$External(href)
					));
				}
			});
		},
		bX: function(flags)
		{
			return A3(impl.bX, flags, _Browser_getUrl(), key);
		},
		bZ: impl.bZ,
		b3: impl.b3,
		ca: impl.ca
	});
}

function _Browser_getUrl()
{
	return $elm$url$Url$fromString(_VirtualDom_doc.location.href).a || _Debug_crash(1);
}

var _Browser_go = F2(function(key, n)
{
	return A2($elm$core$Task$perform, $elm$core$Basics$never, _Scheduler_binding(function() {
		n && history.go(n);
		key();
	}));
});

var _Browser_pushUrl = F2(function(key, url)
{
	return A2($elm$core$Task$perform, $elm$core$Basics$never, _Scheduler_binding(function() {
		history.pushState({}, '', url);
		key();
	}));
});

var _Browser_replaceUrl = F2(function(key, url)
{
	return A2($elm$core$Task$perform, $elm$core$Basics$never, _Scheduler_binding(function() {
		history.replaceState({}, '', url);
		key();
	}));
});



// GLOBAL EVENTS


var _Browser_fakeNode = { addEventListener: function() {}, removeEventListener: function() {} };
var _Browser_doc = typeof document !== 'undefined' ? document : _Browser_fakeNode;
var _Browser_window = typeof window !== 'undefined' ? window : _Browser_fakeNode;

var _Browser_on = F3(function(node, eventName, sendToSelf)
{
	return _Scheduler_spawn(_Scheduler_binding(function(callback)
	{
		function handler(event)	{ _Scheduler_rawSpawn(sendToSelf(event)); }
		node.addEventListener(eventName, handler, _VirtualDom_passiveSupported && { passive: true });
		return function() { node.removeEventListener(eventName, handler); };
	}));
});

var _Browser_decodeEvent = F2(function(decoder, event)
{
	var result = _Json_runHelp(decoder, event);
	return $elm$core$Result$isOk(result) ? $elm$core$Maybe$Just(result.a) : $elm$core$Maybe$Nothing;
});



// PAGE VISIBILITY


function _Browser_visibilityInfo()
{
	return (typeof _VirtualDom_doc.hidden !== 'undefined')
		? { b1: 'hidden', b0: 'visibilitychange' }
		:
	(typeof _VirtualDom_doc.mozHidden !== 'undefined')
		? { b1: 'mozHidden', b0: 'mozvisibilitychange' }
		:
	(typeof _VirtualDom_doc.msHidden !== 'undefined')
		? { b1: 'msHidden', b0: 'msvisibilitychange' }
		:
	(typeof _VirtualDom_doc.webkitHidden !== 'undefined')
		? { b1: 'webkitHidden', b0: 'webkitvisibilitychange' }
		: { b1: 'hidden', b0: 'visibilitychange' };
}



// ANIMATION FRAMES


function _Browser_rAF()
{
	return _Scheduler_binding(function(callback)
	{
		var id = _Browser_requestAnimationFrame(function() {
			callback(_Scheduler_succeed(Date.now()));
		});

		return function() {
			_Browser_cancelAnimationFrame(id);
		};
	});
}


function _Browser_now()
{
	return _Scheduler_binding(function(callback)
	{
		callback(_Scheduler_succeed(Date.now()));
	});
}



// DOM STUFF


function _Browser_withNode(id, doStuff)
{
	return _Scheduler_binding(function(callback)
	{
		_Browser_requestAnimationFrame(function() {
			var node = document.getElementById(id);
			callback(node
				? _Scheduler_succeed(doStuff(node))
				: _Scheduler_fail($elm$browser$Browser$Dom$NotFound(id))
			);
		});
	});
}


function _Browser_withWindow(doStuff)
{
	return _Scheduler_binding(function(callback)
	{
		_Browser_requestAnimationFrame(function() {
			callback(_Scheduler_succeed(doStuff()));
		});
	});
}


// FOCUS and BLUR


var _Browser_call = F2(function(functionName, id)
{
	return _Browser_withNode(id, function(node) {
		node[functionName]();
		return _Utils_Tuple0;
	});
});



// WINDOW VIEWPORT


function _Browser_getViewport()
{
	return {
		bD: _Browser_getScene(),
		bP: {
			bn: _Browser_window.pageXOffset,
			bo: _Browser_window.pageYOffset,
			bF: _Browser_doc.documentElement.clientWidth,
			bG: _Browser_doc.documentElement.clientHeight
		}
	};
}

function _Browser_getScene()
{
	var body = _Browser_doc.body;
	var elem = _Browser_doc.documentElement;
	return {
		bF: Math.max(body.scrollWidth, body.offsetWidth, elem.scrollWidth, elem.offsetWidth, elem.clientWidth),
		bG: Math.max(body.scrollHeight, body.offsetHeight, elem.scrollHeight, elem.offsetHeight, elem.clientHeight)
	};
}

var _Browser_setViewport = F2(function(x, y)
{
	return _Browser_withWindow(function()
	{
		_Browser_window.scroll(x, y);
		return _Utils_Tuple0;
	});
});



// ELEMENT VIEWPORT


function _Browser_getViewportOf(id)
{
	return _Browser_withNode(id, function(node)
	{
		return {
			bD: {
				bF: node.scrollWidth,
				bG: node.scrollHeight
			},
			bP: {
				bn: node.scrollLeft,
				bo: node.scrollTop,
				bF: node.clientWidth,
				bG: node.clientHeight
			}
		};
	});
}


var _Browser_setViewportOf = F3(function(id, x, y)
{
	return _Browser_withNode(id, function(node)
	{
		node.scrollLeft = x;
		node.scrollTop = y;
		return _Utils_Tuple0;
	});
});



// ELEMENT


function _Browser_getElement(id)
{
	return _Browser_withNode(id, function(node)
	{
		var rect = node.getBoundingClientRect();
		var x = _Browser_window.pageXOffset;
		var y = _Browser_window.pageYOffset;
		return {
			bD: _Browser_getScene(),
			bP: {
				bn: x,
				bo: y,
				bF: _Browser_doc.documentElement.clientWidth,
				bG: _Browser_doc.documentElement.clientHeight
			},
			b4: {
				bn: x + rect.left,
				bo: y + rect.top,
				bF: rect.width,
				bG: rect.height
			}
		};
	});
}



// LOAD and RELOAD


function _Browser_reload(skipCache)
{
	return A2($elm$core$Task$perform, $elm$core$Basics$never, _Scheduler_binding(function(callback)
	{
		_VirtualDom_doc.location.reload(skipCache);
	}));
}

function _Browser_load(url)
{
	return A2($elm$core$Task$perform, $elm$core$Basics$never, _Scheduler_binding(function(callback)
	{
		try
		{
			_Browser_window.location = url;
		}
		catch(err)
		{
			// Only Firefox can throw a NS_ERROR_MALFORMED_URI exception here.
			// Other browsers reload the page, so let's be consistent about that.
			_VirtualDom_doc.location.reload(false);
		}
	}));
}
var $elm$core$Basics$EQ = 1;
var $elm$core$Basics$LT = 0;
var $elm$core$List$cons = _List_cons;
var $elm$core$Dict$foldr = F3(
	function (func, acc, t) {
		foldr:
		while (true) {
			if (t.$ === -2) {
				return acc;
			} else {
				var key = t.b;
				var value = t.c;
				var left = t.d;
				var right = t.e;
				var $temp$func = func,
					$temp$acc = A3(
					func,
					key,
					value,
					A3($elm$core$Dict$foldr, func, acc, right)),
					$temp$t = left;
				func = $temp$func;
				acc = $temp$acc;
				t = $temp$t;
				continue foldr;
			}
		}
	});
var $elm$core$Dict$keys = function (dict) {
	return A3(
		$elm$core$Dict$foldr,
		F3(
			function (key, value, keyList) {
				return A2($elm$core$List$cons, key, keyList);
			}),
		_List_Nil,
		dict);
};
var $elm$core$Set$toList = function (_v0) {
	var dict = _v0;
	return $elm$core$Dict$keys(dict);
};
var $elm$core$Dict$toList = function (dict) {
	return A3(
		$elm$core$Dict$foldr,
		F3(
			function (key, value, list) {
				return A2(
					$elm$core$List$cons,
					_Utils_Tuple2(key, value),
					list);
			}),
		_List_Nil,
		dict);
};
var $elm$core$Elm$JsArray$foldr = _JsArray_foldr;
var $elm$core$Array$foldr = F3(
	function (func, baseCase, _v0) {
		var tree = _v0.c;
		var tail = _v0.d;
		var helper = F2(
			function (node, acc) {
				if (!node.$) {
					var subTree = node.a;
					return A3($elm$core$Elm$JsArray$foldr, helper, acc, subTree);
				} else {
					var values = node.a;
					return A3($elm$core$Elm$JsArray$foldr, func, acc, values);
				}
			});
		return A3(
			$elm$core$Elm$JsArray$foldr,
			helper,
			A3($elm$core$Elm$JsArray$foldr, func, baseCase, tail),
			tree);
	});
var $elm$core$Array$toList = function (array) {
	return A3($elm$core$Array$foldr, $elm$core$List$cons, _List_Nil, array);
};
var $elm$core$Basics$GT = 2;
var $elm$time$Time$Name = function (a) {
	return {$: 0, a: a};
};
var $elm$time$Time$Offset = function (a) {
	return {$: 1, a: a};
};
var $elm$time$Time$Zone = F2(
	function (a, b) {
		return {$: 0, a: a, b: b};
	});
var $elm$time$Time$customZone = $elm$time$Time$Zone;
var $elm$core$Basics$identity = function (x) {
	return x;
};
var $elm$time$Time$Posix = $elm$core$Basics$identity;
var $elm$time$Time$millisToPosix = $elm$core$Basics$identity;
var $elm$time$Time$now = _Time_now($elm$time$Time$millisToPosix);
var $elm$core$Basics$apR = F2(
	function (x, f) {
		return f(x);
	});
var $elm$core$Task$andThen = _Scheduler_andThen;
var $elm$core$Task$succeed = _Scheduler_succeed;
var $elm$core$Task$map = F2(
	function (func, taskA) {
		return A2(
			$elm$core$Task$andThen,
			function (a) {
				return $elm$core$Task$succeed(
					func(a));
			},
			taskA);
	});
var $elm$core$Task$Perform = $elm$core$Basics$identity;
var $elm$core$Task$init = $elm$core$Task$succeed(0);
var $elm$core$Basics$gt = _Utils_gt;
var $elm$core$Basics$add = _Basics_add;
var $elm$core$List$foldl = F3(
	function (func, acc, list) {
		foldl:
		while (true) {
			if (!list.b) {
				return acc;
			} else {
				var x = list.a;
				var xs = list.b;
				var $temp$func = func,
					$temp$acc = A2(func, x, acc),
					$temp$list = xs;
				func = $temp$func;
				acc = $temp$acc;
				list = $temp$list;
				continue foldl;
			}
		}
	});
var $elm$core$List$reverse = function (list) {
	return A3($elm$core$List$foldl, $elm$core$List$cons, _List_Nil, list);
};
var $elm$core$List$foldrHelper = F4(
	function (fn, acc, ctr, ls) {
		if (!ls.b) {
			return acc;
		} else {
			var a = ls.a;
			var r1 = ls.b;
			if (!r1.b) {
				return A2(fn, a, acc);
			} else {
				var b = r1.a;
				var r2 = r1.b;
				if (!r2.b) {
					return A2(
						fn,
						a,
						A2(fn, b, acc));
				} else {
					var c = r2.a;
					var r3 = r2.b;
					if (!r3.b) {
						return A2(
							fn,
							a,
							A2(
								fn,
								b,
								A2(fn, c, acc)));
					} else {
						var d = r3.a;
						var r4 = r3.b;
						var res = (ctr > 500) ? A3(
							$elm$core$List$foldl,
							fn,
							acc,
							$elm$core$List$reverse(r4)) : A4($elm$core$List$foldrHelper, fn, acc, ctr + 1, r4);
						return A2(
							fn,
							a,
							A2(
								fn,
								b,
								A2(
									fn,
									c,
									A2(fn, d, res))));
					}
				}
			}
		}
	});
var $elm$core$List$foldr = F3(
	function (fn, acc, ls) {
		return A4($elm$core$List$foldrHelper, fn, acc, 0, ls);
	});
var $elm$core$List$map = F2(
	function (f, xs) {
		return A3(
			$elm$core$List$foldr,
			F2(
				function (x, acc) {
					return A2(
						$elm$core$List$cons,
						f(x),
						acc);
				}),
			_List_Nil,
			xs);
	});
var $elm$core$Task$map2 = F3(
	function (func, taskA, taskB) {
		return A2(
			$elm$core$Task$andThen,
			function (a) {
				return A2(
					$elm$core$Task$andThen,
					function (b) {
						return $elm$core$Task$succeed(
							A2(func, a, b));
					},
					taskB);
			},
			taskA);
	});
var $elm$core$Task$sequence = function (tasks) {
	return A3(
		$elm$core$List$foldr,
		$elm$core$Task$map2($elm$core$List$cons),
		$elm$core$Task$succeed(_List_Nil),
		tasks);
};
var $elm$core$Result$Ok = function (a) {
	return {$: 0, a: a};
};
var $elm$core$Result$Err = function (a) {
	return {$: 1, a: a};
};
var $elm$core$Basics$True = 0;
var $elm$core$Basics$False = 1;
var $elm$core$Result$isOk = function (result) {
	if (!result.$) {
		return true;
	} else {
		return false;
	}
};
var $elm$json$Json$Decode$Field = F2(
	function (a, b) {
		return {$: 0, a: a, b: b};
	});
var $elm$json$Json$Decode$Index = F2(
	function (a, b) {
		return {$: 1, a: a, b: b};
	});
var $elm$json$Json$Decode$OneOf = function (a) {
	return {$: 2, a: a};
};
var $elm$json$Json$Decode$Failure = F2(
	function (a, b) {
		return {$: 3, a: a, b: b};
	});
var $elm$core$Basics$le = _Utils_le;
var $elm$core$Basics$sub = _Basics_sub;
var $elm$core$Elm$JsArray$empty = _JsArray_empty;
var $elm$core$Basics$ceiling = _Basics_ceiling;
var $elm$core$Basics$fdiv = _Basics_fdiv;
var $elm$core$Basics$logBase = F2(
	function (base, number) {
		return _Basics_log(number) / _Basics_log(base);
	});
var $elm$core$Basics$toFloat = _Basics_toFloat;
var $elm$core$Array$branchFactor = 32;
var $elm$core$Array$shiftStep = $elm$core$Basics$ceiling(
	A2($elm$core$Basics$logBase, 2, $elm$core$Array$branchFactor));
var $elm$core$Array$Array_elm_builtin = F4(
	function (a, b, c, d) {
		return {$: 0, a: a, b: b, c: c, d: d};
	});
var $elm$core$Array$empty = A4($elm$core$Array$Array_elm_builtin, 0, $elm$core$Array$shiftStep, $elm$core$Elm$JsArray$empty, $elm$core$Elm$JsArray$empty);
var $elm$core$Elm$JsArray$initialize = _JsArray_initialize;
var $elm$core$Basics$remainderBy = _Basics_remainderBy;
var $elm$core$Basics$lt = _Utils_lt;
var $elm$core$Basics$apL = F2(
	function (f, x) {
		return f(x);
	});
var $elm$core$Array$Leaf = function (a) {
	return {$: 1, a: a};
};
var $elm$core$Basics$idiv = _Basics_idiv;
var $elm$core$Basics$eq = _Utils_equal;
var $elm$core$Basics$max = F2(
	function (x, y) {
		return (_Utils_cmp(x, y) > 0) ? x : y;
	});
var $elm$core$Basics$mul = _Basics_mul;
var $elm$core$Basics$floor = _Basics_floor;
var $elm$core$Elm$JsArray$length = _JsArray_length;
var $elm$core$Tuple$first = function (_v0) {
	var x = _v0.a;
	return x;
};
var $elm$core$Array$SubTree = function (a) {
	return {$: 0, a: a};
};
var $elm$core$Elm$JsArray$initializeFromList = _JsArray_initializeFromList;
var $elm$core$Array$compressNodes = F2(
	function (nodes, acc) {
		compressNodes:
		while (true) {
			var _v0 = A2($elm$core$Elm$JsArray$initializeFromList, $elm$core$Array$branchFactor, nodes);
			var node = _v0.a;
			var remainingNodes = _v0.b;
			var newAcc = A2(
				$elm$core$List$cons,
				$elm$core$Array$SubTree(node),
				acc);
			if (!remainingNodes.b) {
				return $elm$core$List$reverse(newAcc);
			} else {
				var $temp$nodes = remainingNodes,
					$temp$acc = newAcc;
				nodes = $temp$nodes;
				acc = $temp$acc;
				continue compressNodes;
			}
		}
	});
var $elm$core$Array$treeFromBuilder = F2(
	function (nodeList, nodeListSize) {
		treeFromBuilder:
		while (true) {
			var newNodeSize = $elm$core$Basics$ceiling(nodeListSize / $elm$core$Array$branchFactor);
			if (newNodeSize === 1) {
				return A2($elm$core$Elm$JsArray$initializeFromList, $elm$core$Array$branchFactor, nodeList).a;
			} else {
				var $temp$nodeList = A2($elm$core$Array$compressNodes, nodeList, _List_Nil),
					$temp$nodeListSize = newNodeSize;
				nodeList = $temp$nodeList;
				nodeListSize = $temp$nodeListSize;
				continue treeFromBuilder;
			}
		}
	});
var $elm$core$Array$builderToArray = F2(
	function (reverseNodeList, builder) {
		if (!builder.r) {
			return A4(
				$elm$core$Array$Array_elm_builtin,
				$elm$core$Elm$JsArray$length(builder.s),
				$elm$core$Array$shiftStep,
				$elm$core$Elm$JsArray$empty,
				builder.s);
		} else {
			var correctNodeList = reverseNodeList ? $elm$core$List$reverse(builder.u) : builder.u;
			var treeLen = builder.r * $elm$core$Array$branchFactor;
			var depth = $elm$core$Basics$floor(
				A2($elm$core$Basics$logBase, $elm$core$Array$branchFactor, treeLen - 1));
			var tree = A2($elm$core$Array$treeFromBuilder, correctNodeList, builder.r);
			return A4(
				$elm$core$Array$Array_elm_builtin,
				$elm$core$Elm$JsArray$length(builder.s) + treeLen,
				A2($elm$core$Basics$max, 5, depth * $elm$core$Array$shiftStep),
				tree,
				builder.s);
		}
	});
var $elm$core$Array$initializeHelp = F5(
	function (fn, fromIndex, len, nodeList, tail) {
		initializeHelp:
		while (true) {
			if (fromIndex < 0) {
				return A2(
					$elm$core$Array$builderToArray,
					false,
					{s: tail, u: nodeList, r: (len / $elm$core$Array$branchFactor) | 0});
			} else {
				var leaf = $elm$core$Array$Leaf(
					A3($elm$core$Elm$JsArray$initialize, $elm$core$Array$branchFactor, fromIndex, fn));
				var $temp$fn = fn,
					$temp$fromIndex = fromIndex - $elm$core$Array$branchFactor,
					$temp$len = len,
					$temp$nodeList = A2($elm$core$List$cons, leaf, nodeList),
					$temp$tail = tail;
				fn = $temp$fn;
				fromIndex = $temp$fromIndex;
				len = $temp$len;
				nodeList = $temp$nodeList;
				tail = $temp$tail;
				continue initializeHelp;
			}
		}
	});
var $elm$core$Array$initialize = F2(
	function (len, fn) {
		if (len <= 0) {
			return $elm$core$Array$empty;
		} else {
			var tailLen = len % $elm$core$Array$branchFactor;
			var initialFromIndex = (len - tailLen) - $elm$core$Array$branchFactor;
			var tail = A3($elm$core$Elm$JsArray$initialize, tailLen, len - tailLen, fn);
			return A5($elm$core$Array$initializeHelp, fn, initialFromIndex, len, _List_Nil, tail);
		}
	});
var $elm$core$Maybe$Just = function (a) {
	return {$: 0, a: a};
};
var $elm$core$Maybe$Nothing = {$: 1};
var $elm$core$String$all = _String_all;
var $elm$core$Basics$and = _Basics_and;
var $elm$core$String$join = F2(
	function (sep, chunks) {
		return A2(
			_String_join,
			sep,
			_List_toArray(chunks));
	});
var $elm$core$Basics$append = _Utils_append;
var $elm$json$Json$Encode$encode = _Json_encode;
var $elm$core$String$split = F2(
	function (sep, string) {
		return _List_fromArray(
			A2(_String_split, sep, string));
	});
var $elm$json$Json$Decode$indent = function (str) {
	return A2(
		$elm$core$String$join,
		'\u000A    ',
		A2($elm$core$String$split, '\u000A', str));
};
var $elm$core$List$length = function (xs) {
	return A3(
		$elm$core$List$foldl,
		F2(
			function (_v0, i) {
				return i + 1;
			}),
		0,
		xs);
};
var $elm$core$String$uncons = _String_uncons;
var $elm$core$String$fromInt = _String_fromNumber;
var $elm$core$Basics$or = _Basics_or;
var $elm$core$Char$toCode = _Char_toCode;
var $elm$core$Char$isLower = function (_char) {
	var code = $elm$core$Char$toCode(_char);
	return (97 <= code) && (code <= 122);
};
var $elm$core$Char$isUpper = function (_char) {
	var code = $elm$core$Char$toCode(_char);
	return (code <= 90) && (65 <= code);
};
var $elm$core$Char$isAlpha = function (_char) {
	return $elm$core$Char$isLower(_char) || $elm$core$Char$isUpper(_char);
};
var $elm$core$List$map2 = _List_map2;
var $elm$core$List$rangeHelp = F3(
	function (lo, hi, list) {
		rangeHelp:
		while (true) {
			if (_Utils_cmp(lo, hi) < 1) {
				var $temp$lo = lo,
					$temp$hi = hi - 1,
					$temp$list = A2($elm$core$List$cons, hi, list);
				lo = $temp$lo;
				hi = $temp$hi;
				list = $temp$list;
				continue rangeHelp;
			} else {
				return list;
			}
		}
	});
var $elm$core$List$range = F2(
	function (lo, hi) {
		return A3($elm$core$List$rangeHelp, lo, hi, _List_Nil);
	});
var $elm$core$List$indexedMap = F2(
	function (f, xs) {
		return A3(
			$elm$core$List$map2,
			f,
			A2(
				$elm$core$List$range,
				0,
				$elm$core$List$length(xs) - 1),
			xs);
	});
var $elm$core$Char$isDigit = function (_char) {
	var code = $elm$core$Char$toCode(_char);
	return (code <= 57) && (48 <= code);
};
var $elm$core$Char$isAlphaNum = function (_char) {
	return $elm$core$Char$isLower(_char) || ($elm$core$Char$isUpper(_char) || $elm$core$Char$isDigit(_char));
};
var $elm$json$Json$Decode$errorOneOf = F2(
	function (i, error) {
		return '\u000A\u000A(' + ($elm$core$String$fromInt(i + 1) + (') ' + $elm$json$Json$Decode$indent(
			$elm$json$Json$Decode$errorToString(error))));
	});
var $elm$json$Json$Decode$errorToString = function (error) {
	return A2($elm$json$Json$Decode$errorToStringHelp, error, _List_Nil);
};
var $elm$json$Json$Decode$errorToStringHelp = F2(
	function (error, context) {
		errorToStringHelp:
		while (true) {
			switch (error.$) {
				case 0:
					var f = error.a;
					var err = error.b;
					var isSimple = function () {
						var _v1 = $elm$core$String$uncons(f);
						if (_v1.$ === 1) {
							return false;
						} else {
							var _v2 = _v1.a;
							var _char = _v2.a;
							var rest = _v2.b;
							return $elm$core$Char$isAlpha(_char) && A2($elm$core$String$all, $elm$core$Char$isAlphaNum, rest);
						}
					}();
					var fieldName = isSimple ? ('.' + f) : ('[\u0027' + (f + '\u0027]'));
					var $temp$error = err,
						$temp$context = A2($elm$core$List$cons, fieldName, context);
					error = $temp$error;
					context = $temp$context;
					continue errorToStringHelp;
				case 1:
					var i = error.a;
					var err = error.b;
					var indexName = '[' + ($elm$core$String$fromInt(i) + ']');
					var $temp$error = err,
						$temp$context = A2($elm$core$List$cons, indexName, context);
					error = $temp$error;
					context = $temp$context;
					continue errorToStringHelp;
				case 2:
					var errors = error.a;
					if (!errors.b) {
						return 'Ran into a Json.Decode.oneOf with no possibilities' + function () {
							if (!context.b) {
								return '!';
							} else {
								return ' at json' + A2(
									$elm$core$String$join,
									'',
									$elm$core$List$reverse(context));
							}
						}();
					} else {
						if (!errors.b.b) {
							var err = errors.a;
							var $temp$error = err,
								$temp$context = context;
							error = $temp$error;
							context = $temp$context;
							continue errorToStringHelp;
						} else {
							var starter = function () {
								if (!context.b) {
									return 'Json.Decode.oneOf';
								} else {
									return 'The Json.Decode.oneOf at json' + A2(
										$elm$core$String$join,
										'',
										$elm$core$List$reverse(context));
								}
							}();
							var introduction = starter + (' failed in the following ' + ($elm$core$String$fromInt(
								$elm$core$List$length(errors)) + ' ways:'));
							return A2(
								$elm$core$String$join,
								'\u000A\u000A',
								A2(
									$elm$core$List$cons,
									introduction,
									A2($elm$core$List$indexedMap, $elm$json$Json$Decode$errorOneOf, errors)));
						}
					}
				default:
					var msg = error.a;
					var json = error.b;
					var introduction = function () {
						if (!context.b) {
							return 'Problem with the given value:\u000A\u000A';
						} else {
							return 'Problem with the value at json' + (A2(
								$elm$core$String$join,
								'',
								$elm$core$List$reverse(context)) + ':\u000A\u000A    ');
						}
					}();
					return introduction + ($elm$json$Json$Decode$indent(
						A2($elm$json$Json$Encode$encode, 4, json)) + ('\u000A\u000A' + msg));
			}
		}
	});
var $elm$core$Platform$sendToApp = _Platform_sendToApp;
var $elm$core$Task$spawnCmd = F2(
	function (router, _v0) {
		var task = _v0;
		return _Scheduler_spawn(
			A2(
				$elm$core$Task$andThen,
				$elm$core$Platform$sendToApp(router),
				task));
	});
var $elm$core$Task$onEffects = F3(
	function (router, commands, state) {
		return A2(
			$elm$core$Task$map,
			function (_v0) {
				return 0;
			},
			$elm$core$Task$sequence(
				A2(
					$elm$core$List$map,
					$elm$core$Task$spawnCmd(router),
					commands)));
	});
var $elm$core$Task$onSelfMsg = F3(
	function (_v0, _v1, _v2) {
		return $elm$core$Task$succeed(0);
	});
var $elm$core$Task$cmdMap = F2(
	function (tagger, _v0) {
		var task = _v0;
		return A2($elm$core$Task$map, tagger, task);
	});
_Platform_effectManagers['Task'] = _Platform_createManager($elm$core$Task$init, $elm$core$Task$onEffects, $elm$core$Task$onSelfMsg, $elm$core$Task$cmdMap);
var $elm$core$Task$command = _Platform_leaf('Task');
var $elm$core$Task$perform = F2(
	function (toMessage, task) {
		return $elm$core$Task$command(
			A2($elm$core$Task$map, toMessage, task));
	});
var $author$project$Main$ClockInitialized = function (a) {
	return {$: 5, a: a};
};
var $elm$json$Json$Decode$int = _Json_decodeInt;
var $elm$core$Maybe$map = F2(
	function (f, maybe) {
		if (!maybe.$) {
			var value = maybe.a;
			return $elm$core$Maybe$Just(
				f(value));
		} else {
			return $elm$core$Maybe$Nothing;
		}
	});
var $elm$json$Json$Decode$bool = _Json_decodeBool;
var $elm$json$Json$Decode$list = _Json_decodeList;
var $elm$core$String$trim = _String_trim;
var $elm$json$Json$Decode$field = _Json_decodeField;
var $elm$json$Json$Decode$string = _Json_decodeString;
var $elm$core$String$isEmpty = function (string) {
	return string === '';
};
var $elm$core$Result$toMaybe = function (result) {
	if (!result.$) {
		var v = result.a;
		return $elm$core$Maybe$Just(v);
	} else {
		return $elm$core$Maybe$Nothing;
	}
};
var $author$project$Main$CardsTab = 0;
var $author$project$Main$Epic = 3;
var $author$project$Main$Rare = 2;
var $author$project$Main$Stats = F6(
	function (health, attack, defense, specialAttack, specialDefense, speed) {
		return {am: speed, R: attack, I: health, S: defense, ar: specialAttack, as: specialDefense};
	});
var $author$project$Main$Common = 0;
var $author$project$Main$Uncommon = 1;
var $author$project$Main$Legendary = 4;
var $author$project$Main$CardTemplate = F4(
	function (name, rarity, stats, artUrl) {
		return {d: name, c: stats, N: artUrl, j: rarity};
	});
var $author$project$Main$cardPool = _List_fromArray(
	[
		A4(
		$author$project$Main$CardTemplate,
		'Shuzz the Poet',
		0,
		A6($author$project$Main$Stats, 70, 50, 40, 50, 50, 70),
		$elm$core$Maybe$Just('cards/shuzz_the_poet_sketch.jpeg')),
		A4(
		$author$project$Main$CardTemplate,
		'River Sprite',
		0,
		A6($author$project$Main$Stats, 65, 45, 55, 50, 55, 60),
		$elm$core$Maybe$Nothing),
		A4(
		$author$project$Main$CardTemplate,
		'Stone Guard',
		1,
		A6($author$project$Main$Stats, 80, 50, 75, 45, 75, 55),
		$elm$core$Maybe$Nothing),
		A4(
		$author$project$Main$CardTemplate,
		'Wind Dancer',
		1,
		A6($author$project$Main$Stats, 60, 65, 45, 65, 55, 90),
		$elm$core$Maybe$Nothing),
		A4(
		$author$project$Main$CardTemplate,
		'Frost Warden',
		2,
		A6($author$project$Main$Stats, 75, 70, 75, 65, 75, 70),
		$elm$core$Maybe$Nothing),
		A4(
		$author$project$Main$CardTemplate,
		'Shadow Blade',
		2,
		A6($author$project$Main$Stats, 60, 90, 55, 80, 55, 90),
		$elm$core$Maybe$Nothing),
		A4(
		$author$project$Main$CardTemplate,
		'Storm Titan',
		3,
		A6($author$project$Main$Stats, 90, 85, 85, 75, 85, 70),
		$elm$core$Maybe$Nothing),
		A4(
		$author$project$Main$CardTemplate,
		'Void Reaper',
		3,
		A6($author$project$Main$Stats, 75, 70, 65, 100, 70, 110),
		$elm$core$Maybe$Nothing),
		A4(
		$author$project$Main$CardTemplate,
		'Celestial Dragon',
		4,
		A6($author$project$Main$Stats, 100, 100, 90, 90, 90, 90),
		$elm$core$Maybe$Nothing),
		A4(
		$author$project$Main$CardTemplate,
		'Eternal Phoenix',
		4,
		A6($author$project$Main$Stats, 95, 95, 85, 100, 85, 100),
		$elm$core$Maybe$Nothing)
	]);
var $elm$json$Json$Decode$map = _Json_map1;
var $elm$json$Json$Decode$null = _Json_decodeNull;
var $elm$json$Json$Decode$oneOf = _Json_oneOf;
var $elm$json$Json$Decode$nullable = function (decoder) {
	return $elm$json$Json$Decode$oneOf(
		_List_fromArray(
			[
				$elm$json$Json$Decode$null($elm$core$Maybe$Nothing),
				A2($elm$json$Json$Decode$map, $elm$core$Maybe$Just, decoder)
			]));
};
var $author$project$Main$BattleIdle = 0;
var $author$project$Main$Card = F5(
	function (id, name, rarity, stats, artUrl) {
		return {b: id, d: name, c: stats, N: artUrl, j: rarity};
	});
var $elm$json$Json$Decode$map5 = _Json_map5;
var $elm$json$Json$Decode$succeed = _Json_succeed;
var $elm$json$Json$Decode$map3 = _Json_map3;
var $elm$json$Json$Decode$andThen = _Json_andThen;
var $author$project$Main$statsDecoder = A2(
	$elm$json$Json$Decode$andThen,
	function (_v0) {
		var health = _v0.a;
		var attack = _v0.b;
		var defense = _v0.c;
		return A4(
			$elm$json$Json$Decode$map3,
			A3($author$project$Main$Stats, health, attack, defense),
			$elm$json$Json$Decode$oneOf(
				_List_fromArray(
					[
						A2($elm$json$Json$Decode$field, 'specialAttack', $elm$json$Json$Decode$int),
						$elm$json$Json$Decode$succeed(
						A2($elm$core$Basics$max, 10, attack))
					])),
			$elm$json$Json$Decode$oneOf(
				_List_fromArray(
					[
						A2($elm$json$Json$Decode$field, 'specialDefense', $elm$json$Json$Decode$int),
						$elm$json$Json$Decode$succeed(
						A2($elm$core$Basics$max, 10, defense))
					])),
			$elm$json$Json$Decode$oneOf(
				_List_fromArray(
					[
						A2($elm$json$Json$Decode$field, 'speed', $elm$json$Json$Decode$int),
						$elm$json$Json$Decode$succeed(
						A2($elm$core$Basics$max, 10, ((attack + defense) / 2) | 0))
					])));
	},
	A4(
		$elm$json$Json$Decode$map3,
		F3(
			function (health, attack, defense) {
				return _Utils_Tuple3(health, attack, defense);
			}),
		A2($elm$json$Json$Decode$field, 'health', $elm$json$Json$Decode$int),
		A2($elm$json$Json$Decode$field, 'attack', $elm$json$Json$Decode$int),
		A2($elm$json$Json$Decode$field, 'defense', $elm$json$Json$Decode$int)));
var $author$project$Main$rarityFromString = function (value) {
	switch (value) {
		case 'Uncommon':
			return 1;
		case 'Rare':
			return 2;
		case 'Epic':
			return 3;
		case 'Legendary':
			return 4;
		default:
			return 0;
	}
};
var $author$project$Main$cardDecoder = A6(
	$elm$json$Json$Decode$map5,
	$author$project$Main$Card,
	A2($elm$json$Json$Decode$field, 'id', $elm$json$Json$Decode$string),
	A2($elm$json$Json$Decode$field, 'name', $elm$json$Json$Decode$string),
	A2(
		$elm$json$Json$Decode$map,
		$author$project$Main$rarityFromString,
		A2($elm$json$Json$Decode$field, 'rarity', $elm$json$Json$Decode$string)),
	A2($elm$json$Json$Decode$field, 'stats', $author$project$Main$statsDecoder),
	$elm$json$Json$Decode$oneOf(
		_List_fromArray(
			[
				A2(
				$elm$json$Json$Decode$field,
				'artUrl',
				$elm$json$Json$Decode$nullable($elm$json$Json$Decode$string)),
				$elm$json$Json$Decode$succeed($elm$core$Maybe$Nothing)
			])));
var $elm$json$Json$Decode$decodeValue = _Json_run;
var $elm$core$Maybe$withDefault = F2(
	function (_default, maybe) {
		if (!maybe.$) {
			var value = maybe.a;
			return value;
		} else {
			return _default;
		}
	});
var $elm$core$Result$withDefault = F2(
	function (def, result) {
		if (!result.$) {
			var a = result.a;
			return a;
		} else {
			return def;
		}
	});
var $elm$core$List$sum = function (numbers) {
	return A3($elm$core$List$foldl, $elm$core$Basics$add, 0, numbers);
};
var $elm$core$String$foldr = _String_foldr;
var $elm$core$String$toList = function (string) {
	return A3($elm$core$String$foldr, $elm$core$List$cons, _List_Nil, string);
};
var $author$project$Main$utf8ByteLength = function (value) {
	return $elm$core$List$sum(
		A2(
			$elm$core$List$map,
			function (character) {
				var code = $elm$core$Char$toCode(character);
				return (code <= 127) ? 1 : ((code <= 2047) ? 2 : ((code <= 65535) ? 3 : 4));
			},
			$elm$core$String$toList(value)));
};
var $author$project$Main$emptyPlayerStats = {aF: 0, aG: 0, aH: 0, aJ: 0, aK: 0, aN: 0, aO: 0, aQ: 0};
var $author$project$Main$defaultPlayerName = 'Card Player';
var $elm$json$Json$Decode$map8 = _Json_map8;
var $author$project$Main$statField = function (fieldName) {
	return A2(
		$elm$json$Json$Decode$map,
		$elm$core$Basics$max(0),
		$elm$json$Json$Decode$oneOf(
			_List_fromArray(
				[
					A2($elm$json$Json$Decode$field, fieldName, $elm$json$Json$Decode$int),
					$elm$json$Json$Decode$succeed(0)
				])));
};
var $author$project$Main$PlayerStats = F8(
	function (packsDrawn, cardsDrawn, battlesPlayed, battlesWon, battlesLost, battlesDrawn, tradesCompleted, cardsTraded) {
		return {aF: battlesWon, aG: cardsDrawn, aH: packsDrawn, aJ: battlesLost, aK: cardsTraded, aN: battlesDrawn, aO: battlesPlayed, aQ: tradesCompleted};
	});
var $author$project$Main$cardsPerDraw = 5;
var $author$project$Main$playerStatsDecoder = A9(
	$elm$json$Json$Decode$map8,
	$author$project$Main$PlayerStats,
	$author$project$Main$statField('packsDrawn'),
	A2(
		$elm$json$Json$Decode$map,
		$elm$core$Basics$max(0),
		$elm$json$Json$Decode$oneOf(
			_List_fromArray(
				[
					A2($elm$json$Json$Decode$field, 'cardsDrawn', $elm$json$Json$Decode$int),
					A2(
					$elm$json$Json$Decode$map,
					function (packs) {
						return packs * $author$project$Main$cardsPerDraw;
					},
					A2($elm$json$Json$Decode$field, 'packsDrawn', $elm$json$Json$Decode$int))
				]))),
	$author$project$Main$statField('battlesPlayed'),
	$author$project$Main$statField('battlesWon'),
	$author$project$Main$statField('battlesLost'),
	$author$project$Main$statField('battlesDrawn'),
	$author$project$Main$statField('tradesCompleted'),
	$author$project$Main$statField('cardsTraded'));
var $elm$json$Json$Decode$map4 = _Json_map4;
var $elm$json$Json$Decode$fail = _Json_fail;
var $author$project$Main$rarityDecoder = A2(
	$elm$json$Json$Decode$andThen,
	function (value) {
		switch (value) {
			case 'Common':
				return $elm$json$Json$Decode$succeed(0);
			case 'Uncommon':
				return $elm$json$Json$Decode$succeed(1);
			case 'Rare':
				return $elm$json$Json$Decode$succeed(2);
			case 'Epic':
				return $elm$json$Json$Decode$succeed(3);
			case 'Legendary':
				return $elm$json$Json$Decode$succeed(4);
			default:
				return $elm$json$Json$Decode$fail('Unknown card rarity: ' + value);
		}
	},
	$elm$json$Json$Decode$string);
var $author$project$Main$cardTemplateDecoder = A5(
	$elm$json$Json$Decode$map4,
	$author$project$Main$CardTemplate,
	A2($elm$json$Json$Decode$field, 'name', $elm$json$Json$Decode$string),
	A2($elm$json$Json$Decode$field, 'rarity', $author$project$Main$rarityDecoder),
	$author$project$Main$statsDecoder,
	$elm$json$Json$Decode$oneOf(
		_List_fromArray(
			[
				A2(
				$elm$json$Json$Decode$field,
				'artUrl',
				$elm$json$Json$Decode$nullable($elm$json$Json$Decode$string)),
				$elm$json$Json$Decode$succeed($elm$core$Maybe$Nothing)
			])));
var $author$project$Main$TradeSession = F5(
	function (transactionId, peerId, localCards, remoteCards, phase) {
		return {k: phase, l: peerId, p: localCards, v: remoteCards, f: transactionId};
	});
var $author$project$Main$ReviewingTrade = 3;
var $author$project$Main$AwaitingTradeCommit = 2;
var $author$project$Main$ChoosingReturnCards = 1;
var $author$project$Main$AwaitingTradeReceipt = 4;
var $author$project$Main$AwaitingOfferResponse = 0;
var $author$project$Main$AwaitingTradeCancellation = 5;
var $author$project$Main$tradePhaseDecoder = A2(
	$elm$json$Json$Decode$andThen,
	function (phase) {
		switch (phase) {
			case 'awaiting-offer-response':
				return $elm$json$Json$Decode$succeed(0);
			case 'choosing-return-cards':
				return $elm$json$Json$Decode$succeed(1);
			case 'awaiting-trade-commit':
				return $elm$json$Json$Decode$succeed(2);
			case 'reviewing-trade':
				return $elm$json$Json$Decode$succeed(3);
			case 'awaiting-trade-receipt':
				return $elm$json$Json$Decode$succeed(4);
			case 'awaiting-trade-cancellation':
				return $elm$json$Json$Decode$succeed(5);
			default:
				return $elm$json$Json$Decode$fail('Unknown card exchange phase.');
		}
	},
	$elm$json$Json$Decode$string);
var $author$project$Main$tradeSessionDecoder = A6(
	$elm$json$Json$Decode$map5,
	$author$project$Main$TradeSession,
	A2($elm$json$Json$Decode$field, 'transactionId', $elm$json$Json$Decode$string),
	A2($elm$json$Json$Decode$field, 'peerId', $elm$json$Json$Decode$string),
	A2(
		$elm$json$Json$Decode$field,
		'localCards',
		$elm$json$Json$Decode$list($author$project$Main$cardDecoder)),
	A2(
		$elm$json$Json$Decode$field,
		'remoteCards',
		$elm$json$Json$Decode$list($author$project$Main$cardDecoder)),
	A2($elm$json$Json$Decode$field, 'phase', $author$project$Main$tradePhaseDecoder));
var $author$project$Main$PendingCardTransfer = F3(
	function (transactionId, peerId, card) {
		return {x: card, l: peerId, f: transactionId};
	});
var $author$project$Main$pendingTransferDecoder = A4(
	$elm$json$Json$Decode$map3,
	$author$project$Main$PendingCardTransfer,
	A2($elm$json$Json$Decode$field, 'transactionId', $elm$json$Json$Decode$string),
	A2($elm$json$Json$Decode$field, 'peerId', $elm$json$Json$Decode$string),
	A2($elm$json$Json$Decode$field, 'card', $author$project$Main$cardDecoder));
var $author$project$Main$maxAdvertisingNameBytes = 12;
var $author$project$Main$decodeSavedState = function (value) {
	var receivedTradeTransactions = A2(
		$elm$core$Result$withDefault,
		_List_Nil,
		A2(
			$elm$json$Json$Decode$decodeValue,
			A2(
				$elm$json$Json$Decode$field,
				'receivedTradeTransactions',
				$elm$json$Json$Decode$list($elm$json$Json$Decode$string)),
			value));
	var receivedPrizeTransactions = A2(
		$elm$core$Result$withDefault,
		_List_Nil,
		A2(
			$elm$json$Json$Decode$decodeValue,
			A2(
				$elm$json$Json$Decode$field,
				'receivedPrizeTransactions',
				$elm$json$Json$Decode$list($elm$json$Json$Decode$string)),
			value));
	var catalogErrorFromFlags = $elm$core$Result$toMaybe(
		A2(
			$elm$json$Json$Decode$decodeValue,
			A2($elm$json$Json$Decode$field, 'catalogError', $elm$json$Json$Decode$string),
			value));
	var starterPackClaimed = A2(
		$elm$core$Result$withDefault,
		false,
		A2(
			$elm$json$Json$Decode$decodeValue,
			A2($elm$json$Json$Decode$field, 'starterPackClaimed', $elm$json$Json$Decode$bool),
			value));
	var battleSelection = A2(
		$elm$core$Result$withDefault,
		_List_Nil,
		A2(
			$elm$json$Json$Decode$decodeValue,
			A2(
				$elm$json$Json$Decode$field,
				'battleSelection',
				$elm$json$Json$Decode$list($elm$json$Json$Decode$string)),
			value));
	var catalogResult = A2(
		$elm$json$Json$Decode$decodeValue,
		A2(
			$elm$json$Json$Decode$field,
			'cardCatalog',
			$elm$json$Json$Decode$list($author$project$Main$cardTemplateDecoder)),
		value);
	var _v0 = function () {
		if (!catalogResult.$) {
			if (!catalogResult.a.b) {
				return _Utils_Tuple2($author$project$Main$cardPool, 'The card catalog is empty; using the built-in cards.');
			} else {
				var templates = catalogResult.a;
				return _Utils_Tuple2(templates, '');
			}
		} else {
			return _Utils_Tuple2(
				$author$project$Main$cardPool,
				A2(
					$elm$core$Maybe$withDefault,
					'Could not read the card catalog; using the built-in cards.',
					A2(
						$elm$core$Maybe$map,
						function (message) {
							return 'Could not load www/cards.json: ' + (message + '. Using the built-in cards.');
						},
						catalogErrorFromFlags)));
		}
	}();
	var catalog = _v0.a;
	var catalogError = _v0.b;
	var tradeSession = A2(
		$elm$core$Result$withDefault,
		$elm$core$Maybe$Nothing,
		A2(
			$elm$json$Json$Decode$decodeValue,
			A2(
				$elm$json$Json$Decode$field,
				'tradeSession',
				$elm$json$Json$Decode$nullable($author$project$Main$tradeSessionDecoder)),
			value));
	var lastDrawTime = A2(
		$elm$core$Result$withDefault,
		0,
		A2(
			$elm$json$Json$Decode$decodeValue,
			A2($elm$json$Json$Decode$field, 'lastDrawTime', $elm$json$Json$Decode$int),
			value));
	var tradeOutbox = A2(
		$elm$core$Result$withDefault,
		_List_Nil,
		A2(
			$elm$json$Json$Decode$decodeValue,
			A2(
				$elm$json$Json$Decode$field,
				'tradeOutbox',
				$elm$json$Json$Decode$list($author$project$Main$pendingTransferDecoder)),
			value));
	var prizeOutbox = A2(
		$elm$core$Result$withDefault,
		_List_Nil,
		A2(
			$elm$json$Json$Decode$decodeValue,
			A2(
				$elm$json$Json$Decode$field,
				'prizeOutbox',
				$elm$json$Json$Decode$list($author$project$Main$pendingTransferDecoder)),
			value));
	var playerName = function (name) {
		return ($elm$core$String$isEmpty(name) || (_Utils_cmp(
			$author$project$Main$utf8ByteLength(name),
			$author$project$Main$maxAdvertisingNameBytes) > 0)) ? $author$project$Main$defaultPlayerName : name;
	}(
		$elm$core$String$trim(
			A2(
				$elm$core$Result$withDefault,
				$author$project$Main$defaultPlayerName,
				A2(
					$elm$json$Json$Decode$decodeValue,
					A2($elm$json$Json$Decode$field, 'playerName', $elm$json$Json$Decode$string),
					value))));
	var collection = A2(
		$elm$core$Result$withDefault,
		_List_Nil,
		A2(
			$elm$json$Json$Decode$decodeValue,
			A2(
				$elm$json$Json$Decode$field,
				'collection',
				$elm$json$Json$Decode$list($author$project$Main$cardDecoder)),
			value));
	var nextCardId = A2(
		$elm$core$Result$withDefault,
		$elm$core$List$length(collection),
		A2(
			$elm$json$Json$Decode$decodeValue,
			A2($elm$json$Json$Decode$field, 'nextCardId', $elm$json$Json$Decode$int),
			value));
	var tokens = A2(
		$elm$core$Result$withDefault,
		0,
		A2(
			$elm$json$Json$Decode$decodeValue,
			A2($elm$json$Json$Decode$field, 'tokens', $elm$json$Json$Decode$int),
			value));
	var stats = A2(
		$elm$core$Result$withDefault,
		$author$project$Main$emptyPlayerStats,
		A2(
			$elm$json$Json$Decode$decodeValue,
			A2($elm$json$Json$Decode$field, 'stats', $author$project$Main$playerStatsDecoder),
			value));
	return {
		a: _List_Nil,
		c: stats,
		J: A2($elm$core$Basics$max, 0, tokens),
		aq: false,
		a_: 0,
		C: _List_Nil,
		ad: 'newest',
		e: collection,
		af: A2($elm$core$Basics$max, 0, nextCardId),
		z: playerName,
		n: '',
		g: 0,
		aI: $elm$core$Maybe$Nothing,
		a8: catalog,
		_: 0,
		aL: false,
		F: prizeOutbox,
		G: tradeOutbox,
		H: $elm$core$Maybe$Nothing,
		aM: $elm$core$Maybe$Nothing,
		a9: catalogError,
		ag: A2($elm$core$Basics$max, 0, lastDrawTime),
		V: $elm$core$Maybe$Nothing,
		h: tradeSession,
		t: false,
		A: $elm$core$Maybe$Nothing,
		w: $elm$core$Maybe$Nothing,
		m: _List_Nil,
		ah: false,
		aP: false,
		a$: _List_Nil,
		P: $elm$core$Maybe$Nothing,
		o: battleSelection,
		i: $elm$core$Maybe$Nothing,
		at: $elm$core$Maybe$Nothing,
		au: $elm$core$Maybe$Nothing,
		av: 'Not connected',
		ba: false,
		aw: 'Starting...',
		aR: $elm$core$Maybe$Nothing,
		a0: $elm$core$Maybe$Nothing,
		aS: _List_Nil,
		aa: _List_Nil,
		D: _List_Nil,
		ai: $elm$core$Maybe$Nothing,
		ax: $elm$core$Maybe$Nothing,
		aj: false,
		B: starterPackClaimed,
		a1: false,
		ay: $elm$core$Maybe$Nothing,
		aT: false,
		a2: $elm$core$Maybe$Nothing,
		az: false,
		ak: receivedPrizeTransactions,
		Q: receivedTradeTransactions
	};
};
var $author$project$Main$init = function (flags) {
	var model = $author$project$Main$decodeSavedState(flags);
	return _Utils_Tuple2(
		model,
		A2($elm$core$Task$perform, $author$project$Main$ClockInitialized, $elm$time$Time$now));
};
var $elm$json$Json$Decode$map2 = _Json_map2;
var $elm$virtual_dom$VirtualDom$toHandlerInt = function (handler) {
	switch (handler.$) {
		case 0:
			return 0;
		case 1:
			return 1;
		case 2:
			return 2;
		default:
			return 3;
	}
};
var $elm$html$Html$h1 = _VirtualDom_node('h1');
var $elm$html$Html$div = _VirtualDom_node('div');
var $elm$html$Html$span = _VirtualDom_node('span');
var $elm$virtual_dom$VirtualDom$text = _VirtualDom_text;
var $elm$html$Html$text = $elm$virtual_dom$VirtualDom$text;
var $elm$json$Json$Encode$string = _Json_wrap;
var $elm$html$Html$Attributes$stringProperty = F2(
	function (key, string) {
		return A2(
			_VirtualDom_property,
			key,
			$elm$json$Json$Encode$string(string));
	});
var $elm$html$Html$Attributes$class = $elm$html$Html$Attributes$stringProperty('className');
var $elm$html$Html$main_ = _VirtualDom_node('main');
var $elm$html$Html$Attributes$title = $elm$html$Html$Attributes$stringProperty('title');
var $elm$html$Html$header = _VirtualDom_node('header');
var $elm$core$Basics$ge = _Utils_ge;
var $elm$core$Basics$not = _Basics_not;
var $author$project$Main$tokensForDraw = 10;
var $elm$core$Basics$min = F2(
	function (x, y) {
		return (_Utils_cmp(x, y) < 0) ? x : y;
	});
var $author$project$Main$drawCooldownMs = (60 * 60) * 1000;
var $author$project$Main$remainingCooldownMs = function (model) {
	return (model.ag <= 0) ? 0 : A2(
		$elm$core$Basics$min,
		$author$project$Main$drawCooldownMs,
		A2($elm$core$Basics$max, 0, $author$project$Main$drawCooldownMs - (model._ - model.ag)));
};
var $author$project$Main$canDraw = function (model) {
	return model.ba && ((model._ > 0) && ((!model.aL) && ((!model.B) || ((!$author$project$Main$remainingCooldownMs(model)) || (_Utils_cmp(model.J, $author$project$Main$tokensForDraw) > -1)))));
};
var $elm$html$Html$nav = _VirtualDom_node('nav');
var $author$project$Main$StatsTab = 3;
var $author$project$Main$BattleTab = 2;
var $elm$virtual_dom$VirtualDom$attribute = F2(
	function (key, value) {
		return A2(
			_VirtualDom_attribute,
			_VirtualDom_noOnOrFormAction(key),
			_VirtualDom_noJavaScriptOrHtmlUri(value));
	});
var $elm$html$Html$Attributes$attribute = $elm$virtual_dom$VirtualDom$attribute;
var $elm$html$Html$button = _VirtualDom_node('button');
var $elm$virtual_dom$VirtualDom$on = _VirtualDom_on;
var $elm$virtual_dom$VirtualDom$Normal = function (a) {
	return {$: 0, a: a};
};
var $elm$html$Html$Events$on = F2(
	function (event, decoder) {
		return A2(
			$elm$virtual_dom$VirtualDom$on,
			event,
			$elm$virtual_dom$VirtualDom$Normal(decoder));
	});
var $elm$html$Html$Events$onClick = function (msg) {
	return A2(
		$elm$html$Html$Events$on,
		'click',
		$elm$json$Json$Decode$succeed(msg));
};
var $author$project$Main$ChangeTab = function (a) {
	return {$: 25, a: a};
};
var $author$project$Main$tabButton = F4(
	function (activeTab, tab, label, icon) {
		return A2(
			$elm$html$Html$button,
			_List_fromArray(
				[
					$elm$html$Html$Attributes$class(
					_Utils_eq(activeTab, tab) ? 'tab-button active' : 'tab-button'),
					$elm$html$Html$Events$onClick(
					$author$project$Main$ChangeTab(tab)),
					A2(
					$elm$html$Html$Attributes$attribute,
					'aria-current',
					_Utils_eq(activeTab, tab) ? 'page' : 'false')
				]),
			_List_fromArray(
				[
					A2(
					$elm$html$Html$span,
					_List_fromArray(
						[
							$elm$html$Html$Attributes$class('tab-icon'),
							A2($elm$html$Html$Attributes$attribute, 'aria-hidden', 'true')
						]),
					_List_fromArray(
						[
							$elm$html$Html$text(icon)
						])),
					A2(
					$elm$html$Html$span,
					_List_fromArray(
						[
							$elm$html$Html$Attributes$class('tab-label')
						]),
					_List_fromArray(
						[
							$elm$html$Html$text(label)
						]))
				]));
	});
var $author$project$Main$TradingTab = 1;
var $author$project$Main$viewTabs = function (activeTab) {
	return A2(
		$elm$html$Html$nav,
		_List_fromArray(
			[
				$elm$html$Html$Attributes$class('tab-nav'),
				A2($elm$html$Html$Attributes$attribute, 'aria-label', 'Main navigation')
			]),
		_List_fromArray(
			[
				A4($author$project$Main$tabButton, activeTab, 0, 'Cards', '♢'),
				A4($author$project$Main$tabButton, activeTab, 1, 'Trading', '⇄'),
				A4($author$project$Main$tabButton, activeTab, 2, 'Battle', '⚔'),
				A4($author$project$Main$tabButton, activeTab, 3, 'Stats', '▤')
			]));
};
var $elm$html$Html$h3 = _VirtualDom_node('h3');
var $elm$html$Html$li = _VirtualDom_node('li');
var $elm$html$Html$ul = _VirtualDom_node('ul');
var $elm$core$List$takeReverse = F3(
	function (n, list, kept) {
		takeReverse:
		while (true) {
			if (n <= 0) {
				return kept;
			} else {
				if (!list.b) {
					return kept;
				} else {
					var x = list.a;
					var xs = list.b;
					var $temp$n = n - 1,
						$temp$list = xs,
						$temp$kept = A2($elm$core$List$cons, x, kept);
					n = $temp$n;
					list = $temp$list;
					kept = $temp$kept;
					continue takeReverse;
				}
			}
		}
	});
var $elm$core$List$takeTailRec = F2(
	function (n, list) {
		return $elm$core$List$reverse(
			A3($elm$core$List$takeReverse, n, list, _List_Nil));
	});
var $elm$core$List$takeFast = F3(
	function (ctr, n, list) {
		if (n <= 0) {
			return _List_Nil;
		} else {
			var _v0 = _Utils_Tuple2(n, list);
			_v0$1:
			while (true) {
				_v0$5:
				while (true) {
					if (!_v0.b.b) {
						return list;
					} else {
						if (_v0.b.b.b) {
							switch (_v0.a) {
								case 1:
									break _v0$1;
								case 2:
									var _v2 = _v0.b;
									var x = _v2.a;
									var _v3 = _v2.b;
									var y = _v3.a;
									return _List_fromArray(
										[x, y]);
								case 3:
									if (_v0.b.b.b.b) {
										var _v4 = _v0.b;
										var x = _v4.a;
										var _v5 = _v4.b;
										var y = _v5.a;
										var _v6 = _v5.b;
										var z = _v6.a;
										return _List_fromArray(
											[x, y, z]);
									} else {
										break _v0$5;
									}
								default:
									if (_v0.b.b.b.b && _v0.b.b.b.b.b) {
										var _v7 = _v0.b;
										var x = _v7.a;
										var _v8 = _v7.b;
										var y = _v8.a;
										var _v9 = _v8.b;
										var z = _v9.a;
										var _v10 = _v9.b;
										var w = _v10.a;
										var tl = _v10.b;
										return (ctr > 1000) ? A2(
											$elm$core$List$cons,
											x,
											A2(
												$elm$core$List$cons,
												y,
												A2(
													$elm$core$List$cons,
													z,
													A2(
														$elm$core$List$cons,
														w,
														A2($elm$core$List$takeTailRec, n - 4, tl))))) : A2(
											$elm$core$List$cons,
											x,
											A2(
												$elm$core$List$cons,
												y,
												A2(
													$elm$core$List$cons,
													z,
													A2(
														$elm$core$List$cons,
														w,
														A3($elm$core$List$takeFast, ctr + 1, n - 4, tl)))));
									} else {
										break _v0$5;
									}
							}
						} else {
							if (_v0.a === 1) {
								break _v0$1;
							} else {
								break _v0$5;
							}
						}
					}
				}
				return list;
			}
			var _v1 = _v0.b;
			var x = _v1.a;
			return _List_fromArray(
				[x]);
		}
	});
var $elm$core$List$take = F2(
	function (n, list) {
		return A3($elm$core$List$takeFast, 0, n, list);
	});
var $elm$core$List$isEmpty = function (xs) {
	if (!xs.b) {
		return true;
	} else {
		return false;
	}
};
var $elm$html$Html$section = _VirtualDom_node('section');
var $author$project$Main$viewActivity = function (log) {
	return $elm$core$List$isEmpty(log) ? $elm$html$Html$text('') : A2(
		$elm$html$Html$section,
		_List_fromArray(
			[
				$elm$html$Html$Attributes$class('activity-section')
			]),
		_List_fromArray(
			[
				A2(
				$elm$html$Html$h3,
				_List_Nil,
				_List_fromArray(
					[
						$elm$html$Html$text('Activity')
					])),
				A2(
				$elm$html$Html$ul,
				_List_fromArray(
					[
						$elm$html$Html$Attributes$class('activity-list')
					]),
				A2(
					$elm$core$List$take,
					4,
					A2(
						$elm$core$List$map,
						function (entry) {
							return A2(
								$elm$html$Html$li,
								_List_Nil,
								_List_fromArray(
									[
										$elm$html$Html$text(entry)
									]));
						},
						log)))
			]));
};
var $elm$html$Html$p = _VirtualDom_node('p');
var $elm$html$Html$h2 = _VirtualDom_node('h2');
var $elm$html$Html$label = _VirtualDom_node('label');
var $elm$virtual_dom$VirtualDom$style = _VirtualDom_style;
var $elm$html$Html$Attributes$style = $elm$virtual_dom$VirtualDom$style;
var $elm$html$Html$Attributes$value = $elm$html$Html$Attributes$stringProperty('value');
var $elm$html$Html$option = _VirtualDom_node('option');
var $elm$html$Html$select = _VirtualDom_node('select');
var $elm$html$Html$Events$alwaysStop = function (x) {
	return _Utils_Tuple2(x, true);
};
var $elm$json$Json$Decode$at = F2(
	function (fields, decoder) {
		return A3($elm$core$List$foldr, $elm$json$Json$Decode$field, decoder, fields);
	});
var $elm$html$Html$Events$targetValue = A2(
	$elm$json$Json$Decode$at,
	_List_fromArray(
		['target', 'value']),
	$elm$json$Json$Decode$string);
var $elm$virtual_dom$VirtualDom$MayStopPropagation = function (a) {
	return {$: 1, a: a};
};
var $elm$html$Html$Events$stopPropagationOn = F2(
	function (event, decoder) {
		return A2(
			$elm$virtual_dom$VirtualDom$on,
			event,
			$elm$virtual_dom$VirtualDom$MayStopPropagation(decoder));
	});
var $elm$html$Html$Events$onInput = function (tagger) {
	return A2(
		$elm$html$Html$Events$stopPropagationOn,
		'input',
		A2(
			$elm$json$Json$Decode$map,
			$elm$html$Html$Events$alwaysStop,
			A2($elm$json$Json$Decode$map, tagger, $elm$html$Html$Events$targetValue)));
};
var $elm$json$Json$Encode$bool = _Json_wrap;
var $elm$html$Html$Attributes$boolProperty = F2(
	function (key, bool) {
		return A2(
			_VirtualDom_property,
			key,
			$elm$json$Json$Encode$bool(bool));
	});
var $elm$html$Html$Attributes$disabled = $elm$html$Html$Attributes$boolProperty('disabled');
var $elm$html$Html$Attributes$selected = $elm$html$Html$Attributes$boolProperty('selected');
var $elm$html$Html$Attributes$alt = $elm$html$Html$Attributes$stringProperty('alt');
var $elm$html$Html$img = _VirtualDom_node('img');
var $elm$html$Html$Attributes$src = function (url) {
	return A2(
		$elm$html$Html$Attributes$stringProperty,
		'src',
		_VirtualDom_noJavaScriptOrHtmlUri(url));
};
var $elm$core$String$toLower = _String_toLower;
var $author$project$Main$SelectCard = function (a) {
	return {$: 29, a: a};
};
var $author$project$Main$rarityToString = function (rarity) {
	switch (rarity) {
		case 0:
			return 'Common';
		case 1:
			return 'Uncommon';
		case 2:
			return 'Rare';
		case 3:
			return 'Epic';
		default:
			return 'Legendary';
	}
};
var $author$project$Main$viewCard = F2(
	function (model, card) {
		return A2(
			$elm$html$Html$button,
			_List_fromArray(
				[
					$elm$html$Html$Attributes$class(
					'card-tile card-tile-button rarity-' + $elm$core$String$toLower(
						$author$project$Main$rarityToString(card.j))),
					$elm$html$Html$Events$onClick(
					$author$project$Main$SelectCard(card.b))
				]),
			_List_fromArray(
				[
					A2(
					$elm$html$Html$div,
					_List_fromArray(
						[
							$elm$html$Html$Attributes$class('card-art')
						]),
					function () {
						var _v0 = card.N;
						if (!_v0.$) {
							var imageUrl = _v0.a;
							return _List_fromArray(
								[
									A2(
									$elm$html$Html$img,
									_List_fromArray(
										[
											$elm$html$Html$Attributes$src(imageUrl),
											$elm$html$Html$Attributes$alt(card.d + ' card art')
										]),
									_List_Nil)
								]);
						} else {
							return _List_fromArray(
								[
									A2(
									$elm$html$Html$span,
									_List_fromArray(
										[
											$elm$html$Html$Attributes$class('card-art-sigil')
										]),
									_List_fromArray(
										[
											$elm$html$Html$text('✦')
										])),
									A2(
									$elm$html$Html$span,
									_List_fromArray(
										[
											$elm$html$Html$Attributes$class('art-caption')
										]),
									_List_fromArray(
										[
											$elm$html$Html$text(
											$author$project$Main$rarityToString(card.j))
										]))
								]);
						}
					}()),
					A2(
					$elm$html$Html$div,
					_List_fromArray(
						[
							$elm$html$Html$Attributes$class('card-details')
						]),
					_List_fromArray(
						[
							A2(
							$elm$html$Html$div,
							_List_fromArray(
								[
									$elm$html$Html$Attributes$class('card-title-row')
								]),
							_List_fromArray(
								[
									A2(
									$elm$html$Html$h3,
									_List_Nil,
									_List_fromArray(
										[
											$elm$html$Html$text(card.d)
										])),
									A2(
									$elm$html$Html$span,
									_List_fromArray(
										[
											$elm$html$Html$Attributes$class('rarity-label')
										]),
									_List_fromArray(
										[
											$elm$html$Html$text(
											$author$project$Main$rarityToString(card.j))
										]))
								])),
							A2(
							$elm$html$Html$div,
							_List_fromArray(
								[
									$elm$html$Html$Attributes$class('stats-row compact-stats')
								]),
							_List_fromArray(
								[
									A2(
									$elm$html$Html$span,
									_List_Nil,
									_List_fromArray(
										[
											$elm$html$Html$text(
											'HP ' + $elm$core$String$fromInt(card.c.I))
										])),
									A2(
									$elm$html$Html$span,
									_List_Nil,
									_List_fromArray(
										[
											$elm$html$Html$text(
											'ATK ' + $elm$core$String$fromInt(card.c.R))
										])),
									A2(
									$elm$html$Html$span,
									_List_Nil,
									_List_fromArray(
										[
											$elm$html$Html$text(
											'DEF ' + $elm$core$String$fromInt(card.c.S))
										]))
								]))
						]))
				]));
	});
var $author$project$Main$RequestDraw = {$: 0};
var $author$project$Main$SetSortOrder = function (a) {
	return {$: 28, a: a};
};
var $elm$core$List$filter = F2(
	function (isGood, list) {
		return A3(
			$elm$core$List$foldr,
			F2(
				function (x, xs) {
					return isGood(x) ? A2($elm$core$List$cons, x, xs) : xs;
				}),
			_List_Nil,
			list);
	});
var $elm$core$Basics$negate = function (n) {
	return -n;
};
var $elm$core$List$sortBy = _List_sortBy;
var $elm$core$Basics$composeR = F3(
	function (f, g, x) {
		return g(
			f(x));
	});
var $author$project$Main$rarityCode = function (rarity) {
	switch (rarity) {
		case 0:
			return 0;
		case 1:
			return 1;
		case 2:
			return 2;
		case 3:
			return 3;
		default:
			return 4;
	}
};
var $author$project$Main$visibleCards = function (model) {
	var matching = function () {
		var _v1 = model.V;
		if (_v1.$ === 1) {
			return model.e;
		} else {
			var rarity = _v1.a;
			return A2(
				$elm$core$List$filter,
				function (card) {
					return _Utils_eq(card.j, rarity);
				},
				model.e);
		}
	}();
	var _v0 = model.ad;
	switch (_v0) {
		case 'name':
			return A2(
				$elm$core$List$sortBy,
				A2(
					$elm$core$Basics$composeR,
					function ($) {
						return $.d;
					},
					$elm$core$String$toLower),
				matching);
		case 'rarity':
			return A2(
				$elm$core$List$sortBy,
				function (card) {
					return $author$project$Main$rarityCode(card.j);
				},
				matching);
		case 'power':
			return A2(
				$elm$core$List$sortBy,
				function (card) {
					return -((card.c.I + card.c.R) + card.c.S);
				},
				matching);
		default:
			return matching;
	}
};
var $elm$core$Basics$modBy = _Basics_modBy;
var $elm$core$String$length = _String_length;
var $elm$core$Bitwise$and = _Bitwise_and;
var $elm$core$Bitwise$shiftRightBy = _Bitwise_shiftRightBy;
var $elm$core$String$repeatHelp = F3(
	function (n, chunk, result) {
		return (n <= 0) ? result : A3(
			$elm$core$String$repeatHelp,
			n >> 1,
			_Utils_ap(chunk, chunk),
			(!(n & 1)) ? result : _Utils_ap(result, chunk));
	});
var $elm$core$String$repeat = F2(
	function (n, chunk) {
		return A3($elm$core$String$repeatHelp, n, chunk, '');
	});
var $elm$core$String$cons = _String_cons;
var $elm$core$String$fromChar = function (_char) {
	return A2($elm$core$String$cons, _char, '');
};
var $elm$core$String$padLeft = F3(
	function (n, _char, string) {
		return _Utils_ap(
			A2(
				$elm$core$String$repeat,
				n - $elm$core$String$length(string),
				$elm$core$String$fromChar(_char)),
			string);
	});
var $author$project$Main$formatDuration = function (milliseconds) {
	var totalSeconds = (milliseconds / 1000) | 0;
	var seconds = A2($elm$core$Basics$modBy, 60, totalSeconds);
	var minutes = A2($elm$core$Basics$modBy, 60, (totalSeconds / 60) | 0);
	var hours = (totalSeconds / 3600) | 0;
	return A3(
		$elm$core$String$padLeft,
		2,
		'0',
		$elm$core$String$fromInt(hours)) + (':' + (A3(
		$elm$core$String$padLeft,
		2,
		'0',
		$elm$core$String$fromInt(minutes)) + (':' + A3(
		$elm$core$String$padLeft,
		2,
		'0',
		$elm$core$String$fromInt(seconds)))));
};
var $author$project$Main$SetRarityFilter = function (a) {
	return {$: 27, a: a};
};
var $author$project$Main$firstPackCardCount = 10;
var $author$project$Main$cardsPerDrawFor = function (model) {
	return (!model.B) ? $author$project$Main$firstPackCardCount : $author$project$Main$cardsPerDraw;
};
var $author$project$Main$ToggleRecentDraw = {$: 2};
var $author$project$Main$viewCardsPage = F4(
	function (model, remaining, drawReady, timerProgress) {
		return A2(
			$elm$html$Html$section,
			_List_Nil,
			_List_fromArray(
				[
					A2(
					$elm$html$Html$section,
					_List_fromArray(
						[
							$elm$html$Html$Attributes$class('panel draw-panel draw-card-panel')
						]),
					_List_fromArray(
						[
							A2(
							$elm$html$Html$div,
							_List_fromArray(
								[
									$elm$html$Html$Attributes$class('panel-heading')
								]),
							_List_fromArray(
								[
									A2(
									$elm$html$Html$div,
									_List_Nil,
									_List_fromArray(
										[
											A2(
											$elm$html$Html$h2,
											_List_Nil,
											_List_fromArray(
												[
													$elm$html$Html$text('Draw a pack')
												]))
										])),
									A2(
									$elm$html$Html$span,
									_List_fromArray(
										[
											$elm$html$Html$Attributes$class('pack-count')
										]),
									_List_fromArray(
										[
											$elm$html$Html$text(
											(!model.B) ? '10-card first pack' : '5 per pack')
										]))
								])),
							A2(
							$elm$html$Html$div,
							_List_fromArray(
								[
									$elm$html$Html$Attributes$class('timer-row')
								]),
							_List_fromArray(
								[
									A2(
									$elm$html$Html$span,
									_List_fromArray(
										[
											$elm$html$Html$Attributes$class('timer-label')
										]),
									_List_fromArray(
										[
											$elm$html$Html$text(
											(!model.B) ? 'STARTER PACK' : ((!remaining) ? 'NEXT PACK' : 'NEXT PACK IN'))
										])),
									A2(
									$elm$html$Html$span,
									_List_fromArray(
										[
											$elm$html$Html$Attributes$class(
											((!model.B) || (!remaining)) ? 'timer-value timer-ready' : 'timer-value')
										]),
									_List_fromArray(
										[
											$elm$html$Html$text(
											((!model.B) || (!remaining)) ? 'READY' : $author$project$Main$formatDuration(remaining))
										]))
								])),
							A2(
							$elm$html$Html$div,
							_List_fromArray(
								[
									$elm$html$Html$Attributes$class('timer-track')
								]),
							_List_fromArray(
								[
									A2(
									$elm$html$Html$div,
									_List_fromArray(
										[
											$elm$html$Html$Attributes$class('timer-fill'),
											A2(
											$elm$html$Html$Attributes$style,
											'width',
											(!model.B) ? '100%' : ($elm$core$String$fromInt(timerProgress) + '%'))
										]),
									_List_Nil)
								])),
							A2(
							$elm$html$Html$div,
							_List_fromArray(
								[
									$elm$html$Html$Attributes$class('draw-footer')
								]),
							_List_fromArray(
								[
									A2(
									$elm$html$Html$button,
									_List_fromArray(
										[
											$elm$html$Html$Attributes$class('button button-gold draw-button'),
											$elm$html$Html$Events$onClick($author$project$Main$RequestDraw),
											$elm$html$Html$Attributes$disabled(!drawReady)
										]),
									_List_fromArray(
										[
											$elm$html$Html$text(
											model.aL ? 'Drawing...' : ((!model.B) ? 'Draw 10 Cards' : ((!remaining) ? ('Draw ' + ($elm$core$String$fromInt(
												$author$project$Main$cardsPerDrawFor(model)) + ' Cards')) : (drawReady ? 'Draw early · 10 tokens' : ('Draw ' + ($elm$core$String$fromInt(
												$author$project$Main$cardsPerDrawFor(model)) + ' cards'))))))
										])),
									A2(
									$elm$html$Html$div,
									_List_fromArray(
										[
											$elm$html$Html$Attributes$class('token-note')
										]),
									_List_fromArray(
										[
											A2(
											$elm$html$Html$span,
											_List_fromArray(
												[
													$elm$html$Html$Attributes$class('token-icon')
												]),
											_List_fromArray(
												[
													$elm$html$Html$text('✧')
												])),
											A2(
											$elm$html$Html$span,
											_List_Nil,
											_List_fromArray(
												[
													$elm$html$Html$text(
													$elm$core$String$fromInt(model.J) + ' / 10 tokens')
												]))
										]))
								]))
						])),
					(model.a9 === '') ? $elm$html$Html$text('') : A2(
					$elm$html$Html$p,
					_List_fromArray(
						[
							$elm$html$Html$Attributes$class('catalog-warning')
						]),
					_List_fromArray(
						[
							$elm$html$Html$text(model.a9)
						])),
					$elm$core$List$isEmpty(model.C) ? $elm$html$Html$text('') : A2(
					$elm$html$Html$section,
					_List_fromArray(
						[
							$elm$html$Html$Attributes$class('recent-draw')
						]),
					_List_fromArray(
						[
							A2(
							$elm$html$Html$div,
							_List_fromArray(
								[
									$elm$html$Html$Attributes$class('section-heading')
								]),
							_List_fromArray(
								[
									A2(
									$elm$html$Html$div,
									_List_Nil,
									_List_fromArray(
										[
											A2(
											$elm$html$Html$h2,
											_List_Nil,
											_List_fromArray(
												[
													$elm$html$Html$text('Your new cards')
												]))
										])),
									A2(
									$elm$html$Html$button,
									_List_fromArray(
										[
											$elm$html$Html$Attributes$class('button button-outline recent-toggle'),
											$elm$html$Html$Events$onClick($author$project$Main$ToggleRecentDraw),
											A2(
											$elm$html$Html$Attributes$attribute,
											'aria-expanded',
											model.aj ? 'true' : 'false')
										]),
									_List_fromArray(
										[
											$elm$html$Html$text(
											model.aj ? 'Hide' : ('Show · ' + $elm$core$String$fromInt(
												$elm$core$List$length(model.C))))
										]))
								])),
							model.aj ? A2(
							$elm$html$Html$div,
							_List_fromArray(
								[
									$elm$html$Html$Attributes$class('card-grid recent-grid')
								]),
							A2(
								$elm$core$List$map,
								$author$project$Main$viewCard(model),
								model.C)) : $elm$html$Html$text('')
						])),
					A2(
					$elm$html$Html$section,
					_List_fromArray(
						[
							$elm$html$Html$Attributes$class('collection-section')
						]),
					_List_fromArray(
						[
							A2(
							$elm$html$Html$div,
							_List_fromArray(
								[
									$elm$html$Html$Attributes$class('section-heading')
								]),
							_List_fromArray(
								[
									A2(
									$elm$html$Html$div,
									_List_Nil,
									_List_fromArray(
										[
											A2(
											$elm$html$Html$h2,
											_List_Nil,
											_List_fromArray(
												[
													$elm$html$Html$text('Cards')
												]))
										])),
									A2(
									$elm$html$Html$span,
									_List_fromArray(
										[
											$elm$html$Html$Attributes$class('collection-count')
										]),
									_List_fromArray(
										[
											$elm$html$Html$text(
											$elm$core$String$fromInt(
												$elm$core$List$length(model.e)) + ' cards')
										]))
								])),
							$elm$core$List$isEmpty(model.e) ? A2(
							$elm$html$Html$div,
							_List_fromArray(
								[
									$elm$html$Html$Attributes$class('empty-state')
								]),
							_List_fromArray(
								[
									A2(
									$elm$html$Html$div,
									_List_fromArray(
										[
											$elm$html$Html$Attributes$class('empty-mark')
										]),
									_List_fromArray(
										[
											$elm$html$Html$text('✧')
										])),
									A2(
									$elm$html$Html$h3,
									_List_Nil,
									_List_fromArray(
										[
											$elm$html$Html$text('No cards yet')
										]))
								])) : A2(
							$elm$html$Html$div,
							_List_Nil,
							_List_fromArray(
								[
									A2(
									$elm$html$Html$div,
									_List_fromArray(
										[
											$elm$html$Html$Attributes$class('collection-controls')
										]),
									_List_fromArray(
										[
											A2(
											$elm$html$Html$label,
											_List_fromArray(
												[
													$elm$html$Html$Attributes$class('filter-control')
												]),
											_List_fromArray(
												[
													A2(
													$elm$html$Html$span,
													_List_Nil,
													_List_fromArray(
														[
															$elm$html$Html$text('Rarity')
														])),
													A2(
													$elm$html$Html$select,
													_List_fromArray(
														[
															$elm$html$Html$Events$onInput($author$project$Main$SetRarityFilter)
														]),
													_List_fromArray(
														[
															A2(
															$elm$html$Html$option,
															_List_fromArray(
																[
																	$elm$html$Html$Attributes$value('All'),
																	$elm$html$Html$Attributes$selected(
																	_Utils_eq(model.V, $elm$core$Maybe$Nothing))
																]),
															_List_fromArray(
																[
																	$elm$html$Html$text('All rarities')
																])),
															A2(
															$elm$html$Html$option,
															_List_fromArray(
																[
																	$elm$html$Html$Attributes$value('Common'),
																	$elm$html$Html$Attributes$selected(
																	_Utils_eq(
																		model.V,
																		$elm$core$Maybe$Just(0)))
																]),
															_List_fromArray(
																[
																	$elm$html$Html$text('Common')
																])),
															A2(
															$elm$html$Html$option,
															_List_fromArray(
																[
																	$elm$html$Html$Attributes$value('Uncommon'),
																	$elm$html$Html$Attributes$selected(
																	_Utils_eq(
																		model.V,
																		$elm$core$Maybe$Just(1)))
																]),
															_List_fromArray(
																[
																	$elm$html$Html$text('Uncommon')
																])),
															A2(
															$elm$html$Html$option,
															_List_fromArray(
																[
																	$elm$html$Html$Attributes$value('Rare'),
																	$elm$html$Html$Attributes$selected(
																	_Utils_eq(
																		model.V,
																		$elm$core$Maybe$Just(2)))
																]),
															_List_fromArray(
																[
																	$elm$html$Html$text('Rare')
																])),
															A2(
															$elm$html$Html$option,
															_List_fromArray(
																[
																	$elm$html$Html$Attributes$value('Epic'),
																	$elm$html$Html$Attributes$selected(
																	_Utils_eq(
																		model.V,
																		$elm$core$Maybe$Just(3)))
																]),
															_List_fromArray(
																[
																	$elm$html$Html$text('Epic')
																])),
															A2(
															$elm$html$Html$option,
															_List_fromArray(
																[
																	$elm$html$Html$Attributes$value('Legendary'),
																	$elm$html$Html$Attributes$selected(
																	_Utils_eq(
																		model.V,
																		$elm$core$Maybe$Just(4)))
																]),
															_List_fromArray(
																[
																	$elm$html$Html$text('Legendary')
																]))
														]))
												])),
											A2(
											$elm$html$Html$label,
											_List_fromArray(
												[
													$elm$html$Html$Attributes$class('filter-control')
												]),
											_List_fromArray(
												[
													A2(
													$elm$html$Html$span,
													_List_Nil,
													_List_fromArray(
														[
															$elm$html$Html$text('Sort by')
														])),
													A2(
													$elm$html$Html$select,
													_List_fromArray(
														[
															$elm$html$Html$Events$onInput($author$project$Main$SetSortOrder)
														]),
													_List_fromArray(
														[
															A2(
															$elm$html$Html$option,
															_List_fromArray(
																[
																	$elm$html$Html$Attributes$value('newest'),
																	$elm$html$Html$Attributes$selected(model.ad === 'newest')
																]),
															_List_fromArray(
																[
																	$elm$html$Html$text('Newest')
																])),
															A2(
															$elm$html$Html$option,
															_List_fromArray(
																[
																	$elm$html$Html$Attributes$value('name'),
																	$elm$html$Html$Attributes$selected(model.ad === 'name')
																]),
															_List_fromArray(
																[
																	$elm$html$Html$text('Name')
																])),
															A2(
															$elm$html$Html$option,
															_List_fromArray(
																[
																	$elm$html$Html$Attributes$value('rarity'),
																	$elm$html$Html$Attributes$selected(model.ad === 'rarity')
																]),
															_List_fromArray(
																[
																	$elm$html$Html$text('Rarity')
																])),
															A2(
															$elm$html$Html$option,
															_List_fromArray(
																[
																	$elm$html$Html$Attributes$value('power'),
																	$elm$html$Html$Attributes$selected(model.ad === 'power')
																]),
															_List_fromArray(
																[
																	$elm$html$Html$text('Total stats')
																]))
														]))
												])),
											A2(
											$elm$html$Html$span,
											_List_fromArray(
												[
													$elm$html$Html$Attributes$class('muted small filter-count')
												]),
											_List_fromArray(
												[
													$elm$html$Html$text(
													$elm$core$String$fromInt(
														$elm$core$List$length(
															$author$project$Main$visibleCards(model))) + ' shown')
												]))
										])),
									$elm$core$List$isEmpty(
									$author$project$Main$visibleCards(model)) ? A2(
									$elm$html$Html$div,
									_List_fromArray(
										[
											$elm$html$Html$Attributes$class('empty-state filtered-empty')
										]),
									_List_fromArray(
										[
											A2(
											$elm$html$Html$h3,
											_List_Nil,
											_List_fromArray(
												[
													$elm$html$Html$text('No matching cards')
												]))
										])) : A2(
									$elm$html$Html$div,
									_List_fromArray(
										[
											$elm$html$Html$Attributes$class('card-grid')
										]),
									A2(
										$elm$core$List$map,
										$author$project$Main$viewCard(model),
										$author$project$Main$visibleCards(model)))
								]))
						]))
				]));
	});
var $elm$core$List$any = F2(
	function (isOkay, list) {
		any:
		while (true) {
			if (!list.b) {
				return false;
			} else {
				var x = list.a;
				var xs = list.b;
				if (isOkay(x)) {
					return true;
				} else {
					var $temp$isOkay = isOkay,
						$temp$list = xs;
					isOkay = $temp$isOkay;
					list = $temp$list;
					continue any;
				}
			}
		}
	});
var $elm$core$Basics$round = _Basics_round;
var $elm$html$Html$strong = _VirtualDom_node('strong');
var $elm$html$Html$article = _VirtualDom_node('article');
var $author$project$Main$viewStatCard = F3(
	function (label, value, icon) {
		return A2(
			$elm$html$Html$article,
			_List_fromArray(
				[
					$elm$html$Html$Attributes$class('stat-card')
				]),
			_List_fromArray(
				[
					A2(
					$elm$html$Html$span,
					_List_fromArray(
						[
							$elm$html$Html$Attributes$class('stat-icon'),
							A2($elm$html$Html$Attributes$attribute, 'aria-hidden', 'true')
						]),
					_List_fromArray(
						[
							$elm$html$Html$text(icon)
						])),
					A2(
					$elm$html$Html$p,
					_List_fromArray(
						[
							$elm$html$Html$Attributes$class('eyebrow')
						]),
					_List_fromArray(
						[
							$elm$html$Html$text(label)
						])),
					A2(
					$elm$html$Html$strong,
					_List_fromArray(
						[
							$elm$html$Html$Attributes$class('stat-value')
						]),
					_List_fromArray(
						[
							$elm$html$Html$text(value)
						]))
				]));
	});
var $elm$json$Json$Encode$null = _Json_encodeNull;
var $elm$json$Json$Encode$object = function (pairs) {
	return _Json_wrap(
		A3(
			$elm$core$List$foldl,
			F2(
				function (_v0, obj) {
					var k = _v0.a;
					var v = _v0.b;
					return A3(_Json_addField, k, v, obj);
				}),
			_Json_emptyObject(0),
			pairs));
};
var $elm$json$Json$Encode$int = _Json_wrap;
var $author$project$Main$encodeStats = function (stats) {
	return $elm$json$Json$Encode$object(
		_List_fromArray(
			[
				_Utils_Tuple2(
				'health',
				$elm$json$Json$Encode$int(stats.I)),
				_Utils_Tuple2(
				'attack',
				$elm$json$Json$Encode$int(stats.R)),
				_Utils_Tuple2(
				'defense',
				$elm$json$Json$Encode$int(stats.S)),
				_Utils_Tuple2(
				'specialAttack',
				$elm$json$Json$Encode$int(stats.ar)),
				_Utils_Tuple2(
				'specialDefense',
				$elm$json$Json$Encode$int(stats.as)),
				_Utils_Tuple2(
				'speed',
				$elm$json$Json$Encode$int(stats.am))
			]));
};
var $author$project$Main$cardDefinitionKey = function (card) {
	return A2(
		$elm$json$Json$Encode$encode,
		0,
		$elm$json$Json$Encode$object(
			_List_fromArray(
				[
					_Utils_Tuple2(
					'name',
					$elm$json$Json$Encode$string(card.d)),
					_Utils_Tuple2(
					'rarity',
					$elm$json$Json$Encode$string(
						$author$project$Main$rarityToString(card.j))),
					_Utils_Tuple2(
					'stats',
					$author$project$Main$encodeStats(card.c)),
					_Utils_Tuple2(
					'artUrl',
					A2(
						$elm$core$Maybe$withDefault,
						$elm$json$Json$Encode$null,
						A2($elm$core$Maybe$map, $elm$json$Json$Encode$string, card.N)))
				])));
};
var $author$project$Main$viewStatsPage = function (model) {
	var uniqueCatalog = A3(
		$elm$core$List$foldl,
		F2(
			function (template, known) {
				return A2(
					$elm$core$List$any,
					function (entry) {
						return _Utils_eq(
							$author$project$Main$cardDefinitionKey(entry),
							$author$project$Main$cardDefinitionKey(template));
					},
					known) ? known : A2($elm$core$List$cons, template, known);
			}),
		_List_Nil,
		model.a8);
	var collectedDefinitions = A3(
		$elm$core$List$foldl,
		F2(
			function (card, known) {
				var key = $author$project$Main$cardDefinitionKey(card);
				return (A2(
					$elm$core$List$any,
					function (template) {
						return _Utils_eq(
							$author$project$Main$cardDefinitionKey(template),
							key);
					},
					uniqueCatalog) && (!A2(
					$elm$core$List$any,
					function (entry) {
						return _Utils_eq(
							$author$project$Main$cardDefinitionKey(entry),
							key);
					},
					known))) ? A2($elm$core$List$cons, card, known) : known;
			}),
		_List_Nil,
		model.e);
	var collectedCount = $elm$core$List$length(collectedDefinitions);
	var librarySize = $elm$core$List$length(uniqueCatalog);
	var collectionPercent = (!librarySize) ? 0 : $elm$core$Basics$round((collectedCount * 100) / librarySize);
	var progressWidth = $elm$core$String$fromInt(collectionPercent) + '%';
	return A2(
		$elm$html$Html$section,
		_List_fromArray(
			[
				$elm$html$Html$Attributes$class('page-content stats-page')
			]),
		_List_fromArray(
			[
				A2(
				$elm$html$Html$div,
				_List_fromArray(
					[
						$elm$html$Html$Attributes$class('section-heading')
					]),
				_List_fromArray(
					[
						A2(
						$elm$html$Html$div,
						_List_Nil,
						_List_fromArray(
							[
								A2(
								$elm$html$Html$h2,
								_List_Nil,
								_List_fromArray(
									[
										$elm$html$Html$text('Stats')
									]))
							])),
						A2(
						$elm$html$Html$span,
						_List_fromArray(
							[
								$elm$html$Html$Attributes$class('stats-heading-icon'),
								A2($elm$html$Html$Attributes$attribute, 'aria-hidden', 'true')
							]),
						_List_fromArray(
							[
								$elm$html$Html$text('✧')
							]))
					])),
				A2(
				$elm$html$Html$div,
				_List_fromArray(
					[
						$elm$html$Html$Attributes$class('stats-grid')
					]),
				_List_fromArray(
					[
						A3(
						$author$project$Main$viewStatCard,
						'Packs opened',
						$elm$core$String$fromInt(model.c.aH),
						'▤'),
						A3(
						$author$project$Main$viewStatCard,
						'Cards drawn',
						$elm$core$String$fromInt(model.c.aG),
						'✦'),
						A3(
						$author$project$Main$viewStatCard,
						'Trades completed',
						$elm$core$String$fromInt(model.c.aQ),
						'⇄'),
						A3(
						$author$project$Main$viewStatCard,
						'Cards exchanged',
						$elm$core$String$fromInt(model.c.aK),
						'♧'),
						A3(
						$author$project$Main$viewStatCard,
						'Battles fought',
						$elm$core$String$fromInt(model.c.aO),
						'⚔'),
						A3(
						$author$project$Main$viewStatCard,
						'W / L / D',
						$elm$core$String$fromInt(model.c.aF) + (' / ' + ($elm$core$String$fromInt(model.c.aJ) + (' / ' + $elm$core$String$fromInt(model.c.aN)))),
						'⚑')
					])),
				A2(
				$elm$html$Html$section,
				_List_fromArray(
					[
						$elm$html$Html$Attributes$class('panel collection-progress')
					]),
				_List_fromArray(
					[
						A2(
						$elm$html$Html$div,
						_List_fromArray(
							[
								$elm$html$Html$Attributes$class('collection-progress-heading')
							]),
						_List_fromArray(
							[
								A2(
								$elm$html$Html$div,
								_List_Nil,
								_List_fromArray(
									[
										A2(
										$elm$html$Html$h3,
										_List_Nil,
										_List_fromArray(
											[
												$elm$html$Html$text('Collection')
											]))
									])),
								A2(
								$elm$html$Html$strong,
								_List_fromArray(
									[
										$elm$html$Html$Attributes$class('collection-percent')
									]),
								_List_fromArray(
									[
										$elm$html$Html$text(progressWidth)
									]))
							])),
						A2(
						$elm$html$Html$div,
						_List_fromArray(
							[
								$elm$html$Html$Attributes$class('collection-progress-track'),
								A2($elm$html$Html$Attributes$attribute, 'role', 'progressbar'),
								A2($elm$html$Html$Attributes$attribute, 'aria-label', 'Unique cards collected'),
								A2($elm$html$Html$Attributes$attribute, 'aria-valuemin', '0'),
								A2(
								$elm$html$Html$Attributes$attribute,
								'aria-valuemax',
								$elm$core$String$fromInt(
									A2($elm$core$Basics$max, 1, librarySize))),
								A2(
								$elm$html$Html$Attributes$attribute,
								'aria-valuenow',
								$elm$core$String$fromInt(collectedCount))
							]),
						_List_fromArray(
							[
								A2(
								$elm$html$Html$div,
								_List_fromArray(
									[
										$elm$html$Html$Attributes$class('collection-progress-fill'),
										A2($elm$html$Html$Attributes$style, 'width', progressWidth)
									]),
								_List_Nil)
							])),
						A2(
						$elm$html$Html$p,
						_List_fromArray(
							[
								$elm$html$Html$Attributes$class('muted collection-progress-copy')
							]),
						_List_fromArray(
							[
								$elm$html$Html$text(
								$elm$core$String$fromInt(collectedCount) + (' / ' + ($elm$core$String$fromInt(librarySize) + ' unique cards')))
							]))
					])),
				A2(
				$elm$html$Html$p,
				_List_fromArray(
					[
						$elm$html$Html$Attributes$class('stats-history-note')
					]),
				_List_fromArray(
					[
						$elm$html$Html$text('Tracking starts with this version.')
					]))
			]));
};
var $elm$html$Html$h4 = _VirtualDom_node('h4');
var $elm$core$List$member = F2(
	function (x, xs) {
		return A2(
			$elm$core$List$any,
			function (a) {
				return _Utils_eq(a, x);
			},
			xs);
	});
var $elm$core$List$head = function (list) {
	if (list.b) {
		var x = list.a;
		var xs = list.b;
		return $elm$core$Maybe$Just(x);
	} else {
		return $elm$core$Maybe$Nothing;
	}
};
var $elm$core$List$maybeCons = F3(
	function (f, mx, xs) {
		var _v0 = f(mx);
		if (!_v0.$) {
			var x = _v0.a;
			return A2($elm$core$List$cons, x, xs);
		} else {
			return xs;
		}
	});
var $elm$core$List$filterMap = F2(
	function (f, xs) {
		return A3(
			$elm$core$List$foldr,
			$elm$core$List$maybeCons(f),
			_List_Nil,
			xs);
	});
var $author$project$Main$battleCardFrom = function (card) {
	return {b: card.b, d: card.d, c: card.c, j: card.j};
};
var $author$project$Main$validBattleSelection = function (model) {
	return A3(
		$elm$core$List$foldl,
		F2(
			function (cardId, selection) {
				return (A2($elm$core$List$member, cardId, selection) || (!A2(
					$elm$core$List$any,
					function (card) {
						return _Utils_eq(card.b, cardId);
					},
					model.e))) ? selection : _Utils_ap(
					selection,
					_List_fromArray(
						[cardId]));
			}),
		_List_Nil,
		model.o);
};
var $author$project$Main$battleDeck = function (model) {
	return A2(
		$elm$core$List$filterMap,
		function (cardId) {
			return A2(
				$elm$core$Maybe$map,
				$author$project$Main$battleCardFrom,
				$elm$core$List$head(
					A2(
						$elm$core$List$filter,
						function (card) {
							return _Utils_eq(card.b, cardId);
						},
						model.e)));
		},
		$author$project$Main$validBattleSelection(model));
};
var $author$project$Main$rarityCost = function (rarity) {
	switch (rarity) {
		case 0:
			return 1;
		case 1:
			return 2;
		case 2:
			return 4;
		case 3:
			return 6;
		default:
			return 7;
	}
};
var $author$project$Main$StartBattle = {$: 33};
var $elm$core$Basics$neq = _Utils_notEqual;
var $author$project$Main$battleLocked = function (model) {
	var _v0 = model.g;
	switch (_v0) {
		case 1:
			return true;
		case 2:
			return !_Utils_eq(model.P, $elm$core$Maybe$Nothing);
		case 3:
			return true;
		case 4:
			return true;
		case 5:
			return true;
		case 6:
			return true;
		default:
			return false;
	}
};
var $author$project$Main$BattleResolving = 4;
var $author$project$Main$BattleRevealing = 3;
var $author$project$Main$viewGuideStat = F2(
	function (name, description) {
		return A2(
			$elm$html$Html$article,
			_List_fromArray(
				[
					$elm$html$Html$Attributes$class('battle-guide-stat')
				]),
			_List_fromArray(
				[
					A2(
					$elm$html$Html$h4,
					_List_Nil,
					_List_fromArray(
						[
							$elm$html$Html$text(name)
						])),
					A2(
					$elm$html$Html$p,
					_List_Nil,
					_List_fromArray(
						[
							$elm$html$Html$text(description)
						]))
				]));
	});
var $author$project$Main$ToggleBattleGuide = {$: 26};
var $author$project$Main$viewBattleGuide = A2(
	$elm$html$Html$section,
	_List_fromArray(
		[
			$elm$html$Html$Attributes$class('panel battle-guide')
		]),
	_List_fromArray(
		[
			A2(
			$elm$html$Html$div,
			_List_fromArray(
				[
					$elm$html$Html$Attributes$class('panel-heading')
				]),
			_List_fromArray(
				[
					A2(
					$elm$html$Html$div,
					_List_Nil,
					_List_fromArray(
						[
							A2(
							$elm$html$Html$h3,
							_List_Nil,
							_List_fromArray(
								[
									$elm$html$Html$text('Battle guide')
								]))
						])),
					A2(
					$elm$html$Html$button,
					_List_fromArray(
						[
							$elm$html$Html$Attributes$class('modal-close guide-close'),
							$elm$html$Html$Events$onClick($author$project$Main$ToggleBattleGuide),
							$elm$html$Html$Attributes$title('Close battle guide')
						]),
					_List_fromArray(
						[
							$elm$html$Html$text('×')
						]))
				])),
			A2(
			$elm$html$Html$div,
			_List_fromArray(
				[
					$elm$html$Html$Attributes$class('battle-guide-columns')
				]),
			_List_fromArray(
				[
					A2(
					$elm$html$Html$div,
					_List_fromArray(
						[
							$elm$html$Html$Attributes$class('battle-guide-stats')
						]),
					_List_fromArray(
						[
							A2($author$project$Main$viewGuideStat, 'Health', 'Survival · affects points'),
							A2($author$project$Main$viewGuideStat, 'Attack', 'Physical damage'),
							A2($author$project$Main$viewGuideStat, 'Defense', 'Blocks physical'),
							A2($author$project$Main$viewGuideStat, 'Special Attack', 'Arcane damage'),
							A2($author$project$Main$viewGuideStat, 'Special Defense', 'Blocks arcane'),
							A2($author$project$Main$viewGuideStat, 'Speed', 'Strikes first · breaks ties')
						])),
					A2(
					$elm$html$Html$div,
					_List_fromArray(
						[
							$elm$html$Html$Attributes$class('battle-guide-flow')
						]),
					_List_fromArray(
						[
							A2(
							$elm$html$Html$h4,
							_List_Nil,
							_List_fromArray(
								[
									$elm$html$Html$text('6 matchups · points decide · speed breaks ties')
								]))
						]))
				]))
		]));
var $author$project$Main$BattleCommitted = 2;
var $author$project$Main$incomingBattle = function (model) {
	return _Utils_eq(model.P, $elm$core$Maybe$Nothing) && ((model.g === 2) || ((!model.g) && (!$elm$core$List$isEmpty(model.D))));
};
var $author$project$Main$battlePhaseLabel = function (model) {
	var _v0 = model.g;
	switch (_v0) {
		case 0:
			return $author$project$Main$incomingBattle(model) ? 'Incoming battle' : 'Ready';
		case 1:
			return 'Preparing...';
		case 2:
			return $author$project$Main$incomingBattle(model) ? 'Incoming battle' : 'Waiting for player';
		case 3:
			return 'Verifying';
		case 4:
			return 'Resolving';
		case 5:
			return 'Verifying result';
		case 6:
			return 'Prize incoming';
		case 7:
			return 'Victory';
		case 8:
			return 'Defeat';
		case 9:
			return 'Draw';
		default:
			return 'Stopped safely';
	}
};
var $elm$core$List$drop = F2(
	function (n, list) {
		drop:
		while (true) {
			if (n <= 0) {
				return list;
			} else {
				if (!list.b) {
					return list;
				} else {
					var x = list.a;
					var xs = list.b;
					var $temp$n = n - 1,
						$temp$list = xs;
					n = $temp$n;
					list = $temp$list;
					continue drop;
				}
			}
		}
	});
var $author$project$Main$viewBattleHealth = F3(
	function (label, remainingHealth, maximumHealth) {
		var safeRemaining = A2($elm$core$Basics$max, 0, remainingHealth);
		var safeMaximum = A2($elm$core$Basics$max, 1, maximumHealth);
		var percentage = A2($elm$core$Basics$min, 100, ((safeRemaining * 100) / safeMaximum) | 0);
		return A2(
			$elm$html$Html$div,
			_List_fromArray(
				[
					$elm$html$Html$Attributes$class('duel-health-line')
				]),
			_List_fromArray(
				[
					A2(
					$elm$html$Html$span,
					_List_fromArray(
						[
							$elm$html$Html$Attributes$class('duel-health-label')
						]),
					_List_fromArray(
						[
							$elm$html$Html$text(label)
						])),
					A2(
					$elm$html$Html$div,
					_List_fromArray(
						[
							$elm$html$Html$Attributes$class('duel-health-track')
						]),
					_List_fromArray(
						[
							A2(
							$elm$html$Html$div,
							_List_fromArray(
								[
									$elm$html$Html$Attributes$class('duel-health-fill'),
									A2(
									$elm$html$Html$Attributes$style,
									'width',
									$elm$core$String$fromInt(percentage) + '%')
								]),
							_List_Nil)
						])),
					A2(
					$elm$html$Html$span,
					_List_fromArray(
						[
							$elm$html$Html$Attributes$class('duel-health-value')
						]),
					_List_fromArray(
						[
							$elm$html$Html$text(
							$elm$core$String$fromInt(safeRemaining) + (' / ' + $elm$core$String$fromInt(safeMaximum)))
						]))
				]));
	});
var $elm$core$String$fromFloat = _String_fromNumber;
var $author$project$Main$formatBattleScore = function (score) {
	return $elm$core$String$fromFloat(
		$elm$core$Basics$round(score * 100) / 100);
};
var $author$project$Main$viewBattleResult = function (model) {
	if (!model.ah) {
		return $elm$html$Html$text('');
	} else {
		var _v0 = model.aM;
		if (_v0.$ === 1) {
			return $elm$html$Html$text('');
		} else {
			var result = _v0.a;
			var orderedOpponentDeck = A2(
				$elm$core$List$filterMap,
				function (cardId) {
					return $elm$core$List$head(
						A2(
							$elm$core$List$filter,
							function (card) {
								return _Utils_eq(card.b, cardId);
							},
							model.D));
				},
				model.aS);
			var opponentScore = model.t ? result.aC : result.aB;
			var localWinner = ((result.K === 'A') && model.t) || ((result.K === 'B') && (!model.t));
			var prizeMessage = function () {
				var _v1 = model.aI;
				if (!_v1.$) {
					var prize = _v1.a;
					return localWinner ? ('You won ' + (prize.d + ' from your opponent.')) : ('You lost ' + (prize.d + ' to your opponent.'));
				} else {
					return (result.K === 'draw') ? 'No card changed hands.' : (localWinner ? 'Your prize card is on its way.' : 'The prize transfer is pending.');
				}
			}();
			var localScore = model.t ? result.aB : result.aC;
			return A2(
				$elm$html$Html$section,
				_List_fromArray(
					[
						$elm$html$Html$Attributes$class('battle-result panel')
					]),
				_List_fromArray(
					[
						A2(
						$elm$html$Html$div,
						_List_fromArray(
							[
								$elm$html$Html$Attributes$class('section-heading')
							]),
						_List_fromArray(
							[
								A2(
								$elm$html$Html$div,
								_List_Nil,
								_List_fromArray(
									[
										A2(
										$elm$html$Html$p,
										_List_fromArray(
											[
												$elm$html$Html$Attributes$class('eyebrow')
											]),
										_List_fromArray(
											[
												$elm$html$Html$text('BATTLE RECAP')
											])),
										A2(
										$elm$html$Html$h3,
										_List_Nil,
										_List_fromArray(
											[
												$elm$html$Html$text(
												(result.K === 'draw') ? 'Draw' : (localWinner ? 'Victory' : 'Defeat'))
											]))
									])),
								A2(
								$elm$html$Html$span,
								_List_fromArray(
									[
										$elm$html$Html$Attributes$class('battle-score')
									]),
								_List_fromArray(
									[
										$elm$html$Html$text(
										$author$project$Main$formatBattleScore(localScore) + (' — ' + $author$project$Main$formatBattleScore(opponentScore)))
									]))
							])),
						A2(
						$elm$html$Html$p,
						_List_fromArray(
							[
								$elm$html$Html$Attributes$class('muted small')
							]),
						_List_fromArray(
							[
								$elm$html$Html$text(
								'Speed ' + ($elm$core$String$fromInt(
									model.t ? result.bg : result.bh) + (' — ' + $elm$core$String$fromInt(
									model.t ? result.bh : result.bg))))
							])),
						A2(
						$elm$html$Html$p,
						_List_fromArray(
							[
								$elm$html$Html$Attributes$class('muted small battle-prize-message')
							]),
						_List_fromArray(
							[
								$elm$html$Html$text(prizeMessage)
							])),
						A2(
						$elm$html$Html$div,
						_List_fromArray(
							[
								$elm$html$Html$Attributes$class('duel-results')
							]),
						A2(
							$elm$core$List$indexedMap,
							F2(
								function (index, duel) {
									var opponentDuelScore = model.t ? duel.aC : duel.aB;
									var localDuelScore = model.t ? duel.aB : duel.aC;
									var opponentCard = $elm$core$List$head(
										A2($elm$core$List$drop, index, orderedOpponentDeck));
									var opponentName = A2(
										$elm$core$Maybe$withDefault,
										'Opponent · slot ' + $elm$core$String$fromInt(index + 1),
										A2(
											$elm$core$Maybe$map,
											function ($) {
												return $.d;
											},
											opponentCard));
									var localDuelWon = ((duel.K === 'A') && model.t) || ((duel.K === 'B') && (!model.t));
									var opponentHp = model.t ? duel.bc : duel.bb;
									var opponentMaxHealth = A2(
										$elm$core$Maybe$withDefault,
										opponentHp,
										A2(
											$elm$core$Maybe$map,
											A2(
												$elm$core$Basics$composeR,
												function ($) {
													return $.c;
												},
												function ($) {
													return $.I;
												}),
											opponentCard));
									var localCard = $elm$core$List$head(
										A2($elm$core$List$drop, index, model.a$));
									var localName = A2(
										$elm$core$Maybe$withDefault,
										'Your card · slot ' + $elm$core$String$fromInt(index + 1),
										A2(
											$elm$core$Maybe$map,
											function ($) {
												return $.d;
											},
											localCard));
									var duelLabel = (duel.K === 'draw') ? 'Draw' : (localDuelWon ? 'Win' : 'Loss');
									var localHp = model.t ? duel.bb : duel.bc;
									var localMaxHealth = A2(
										$elm$core$Maybe$withDefault,
										localHp,
										A2(
											$elm$core$Maybe$map,
											A2(
												$elm$core$Basics$composeR,
												function ($) {
													return $.c;
												},
												function ($) {
													return $.I;
												}),
											localCard));
									return A2(
										$elm$html$Html$article,
										_List_fromArray(
											[
												$elm$html$Html$Attributes$class(
												'duel-result duel-' + $elm$core$String$toLower(duelLabel))
											]),
										_List_fromArray(
											[
												A2(
												$elm$html$Html$div,
												_List_fromArray(
													[
														$elm$html$Html$Attributes$class('duel-result-heading')
													]),
												_List_fromArray(
													[
														A2(
														$elm$html$Html$span,
														_List_fromArray(
															[
																$elm$html$Html$Attributes$class('duel-slot')
															]),
														_List_fromArray(
															[
																$elm$html$Html$text(
																$elm$core$String$fromInt(index + 1))
															])),
														A2(
														$elm$html$Html$div,
														_List_fromArray(
															[
																$elm$html$Html$Attributes$class('duel-matchup')
															]),
														_List_fromArray(
															[
																A2(
																$elm$html$Html$strong,
																_List_Nil,
																_List_fromArray(
																	[
																		$elm$html$Html$text(localName)
																	])),
																A2(
																$elm$html$Html$span,
																_List_fromArray(
																	[
																		$elm$html$Html$Attributes$class('duel-versus')
																	]),
																_List_fromArray(
																	[
																		$elm$html$Html$text('vs')
																	])),
																A2(
																$elm$html$Html$strong,
																_List_Nil,
																_List_fromArray(
																	[
																		$elm$html$Html$text(opponentName)
																	]))
															])),
														A2(
														$elm$html$Html$span,
														_List_fromArray(
															[
																$elm$html$Html$Attributes$class('duel-outcome')
															]),
														_List_fromArray(
															[
																$elm$html$Html$text(duelLabel)
															]))
													])),
												A2(
												$elm$html$Html$div,
												_List_fromArray(
													[
														$elm$html$Html$Attributes$class('duel-result-meta')
													]),
												_List_fromArray(
													[
														$elm$html$Html$text(
														$elm$core$String$fromInt(duel.bf) + (((duel.bf === 1) ? ' round' : ' rounds') + (' · Points ' + ($author$project$Main$formatBattleScore(localDuelScore) + (' — ' + $author$project$Main$formatBattleScore(opponentDuelScore))))))
													])),
												A2(
												$elm$html$Html$div,
												_List_fromArray(
													[
														$elm$html$Html$Attributes$class('duel-health-bars')
													]),
												_List_fromArray(
													[
														A3($author$project$Main$viewBattleHealth, 'Your HP', localHp, localMaxHealth),
														A3($author$project$Main$viewBattleHealth, 'Opponent HP', opponentHp, opponentMaxHealth)
													]))
											]));
								}),
							result.by))
					]));
		}
	}
};
var $author$project$Main$battleActionLabel = function (model) {
	var _v0 = model.g;
	switch (_v0) {
		case 0:
			return $author$project$Main$incomingBattle(model) ? 'Accept battle' : 'Challenge';
		case 1:
			return 'Preparing...';
		case 2:
			return $author$project$Main$incomingBattle(model) ? 'Accept battle' : 'Waiting for player';
		case 3:
			return 'Verifying...';
		case 4:
			return 'Resolving...';
		case 5:
			return 'Checking result...';
		case 6:
			return 'Prize pending';
		case 7:
			return 'Battle again';
		case 8:
			return 'Battle again';
		case 9:
			return 'Battle again';
		default:
			return 'Try again';
	}
};
var $elm$core$List$append = F2(
	function (xs, ys) {
		if (!ys.b) {
			return xs;
		} else {
			return A3($elm$core$List$foldr, $elm$core$List$cons, ys, xs);
		}
	});
var $elm$core$List$concat = function (lists) {
	return A3($elm$core$List$foldr, $elm$core$List$append, _List_Nil, lists);
};
var $elm$core$List$concatMap = F2(
	function (f, list) {
		return $elm$core$List$concat(
			A2($elm$core$List$map, f, list));
	});
var $elm$core$Basics$composeL = F3(
	function (g, f, x) {
		return g(
			f(x));
	});
var $elm$core$List$all = F2(
	function (isOkay, list) {
		return !A2(
			$elm$core$List$any,
			A2($elm$core$Basics$composeL, $elm$core$Basics$not, isOkay),
			list);
	});
var $author$project$Main$statsAsList = function (stats) {
	return _List_fromArray(
		[stats.I, stats.R, stats.S, stats.ar, stats.as, stats.am]);
};
var $author$project$Main$rarityStatBudget = function (rarity) {
	switch (rarity) {
		case 0:
			return 330;
		case 1:
			return 380;
		case 2:
			return 430;
		case 3:
			return 490;
		default:
			return 560;
	}
};
var $author$project$Main$validateBattleCard = function (card) {
	var stats = $author$project$Main$statsAsList(card.c);
	return (!A2(
		$elm$core$List$all,
		function (stat) {
			return (stat >= 10) && (stat <= 150);
		},
		stats)) ? _List_fromArray(
		[card.d + ' has a stat outside 10–150.']) : ((_Utils_cmp(
		$elm$core$List$sum(stats),
		$author$project$Main$rarityStatBudget(card.j)) > 0) ? _List_fromArray(
		[card.d + ' exceeds its rarity stat budget.']) : _List_Nil);
};
var $author$project$Main$validateBattleDeck = function (deck) {
	var sizeErrors = ($elm$core$List$length(deck) !== 6) ? _List_fromArray(
		['Choose exactly six cards.']) : _List_Nil;
	var cardErrors = A2($elm$core$List$concatMap, $author$project$Main$validateBattleCard, deck);
	var copies = A3(
		$elm$core$List$foldl,
		F2(
			function (card, names) {
				return A2($elm$core$List$member, card.d, names) ? names : A2($elm$core$List$cons, card.d, names);
			}),
		_List_Nil,
		deck);
	var copyErrors = A2(
		$elm$core$List$filterMap,
		function (name) {
			return ($elm$core$List$length(
				A2(
					$elm$core$List$filter,
					function (card) {
						return _Utils_eq(card.d, name);
					},
					deck)) > 2) ? $elm$core$Maybe$Just(name + ' appears more than twice.') : $elm$core$Maybe$Nothing;
		},
		copies);
	var cost = $elm$core$List$sum(
		A2(
			$elm$core$List$map,
			A2(
				$elm$core$Basics$composeR,
				function ($) {
					return $.j;
				},
				$author$project$Main$rarityCost),
			deck));
	var costErrors = (cost > 20) ? _List_fromArray(
		[
			'Deck cost ' + ($elm$core$String$fromInt(cost) + ' exceeds the 20-point cap.')
		]) : _List_Nil;
	return _Utils_ap(
		sizeErrors,
		_Utils_ap(
			costErrors,
			_Utils_ap(copyErrors, cardErrors)));
};
var $author$project$Main$battleAnimationLabel = function (phase) {
	switch (phase) {
		case 3:
			return 'Verifying the duel...';
		case 4:
			return 'Resolving duels...';
		case 5:
			return 'Confirming result...';
		default:
			return 'Battle in progress...';
	}
};
var $elm$core$Tuple$pair = F2(
	function (a, b) {
		return _Utils_Tuple2(a, b);
	});
var $author$project$Main$MoveBattleCard = F2(
	function (a, b) {
		return {$: 32, a: a, b: b};
	});
var $author$project$Main$ToggleBattleCard = function (a) {
	return {$: 31, a: a};
};
var $author$project$Main$viewBattleCardChoice = F2(
	function (model, card) {
		var selection = $author$project$Main$validBattleSelection(model);
		var selectedIndex = $elm$core$List$head(
			A2(
				$elm$core$List$filter,
				function (_v2) {
					var id = _v2.b;
					return _Utils_eq(id, card.b);
				},
				A2($elm$core$List$indexedMap, $elm$core$Tuple$pair, selection)));
		var isSelected = !_Utils_eq(selectedIndex, $elm$core$Maybe$Nothing);
		var unavailable = (!isSelected) && ($elm$core$List$length(selection) >= 6);
		return A2(
			$elm$html$Html$article,
			_List_fromArray(
				[
					$elm$html$Html$Attributes$class(
					(isSelected ? 'battle-choice selected ' : 'battle-choice ') + ('rarity-' + $elm$core$String$toLower(
						$author$project$Main$rarityToString(card.j))))
				]),
			_List_fromArray(
				[
					A2(
					$elm$html$Html$button,
					_List_fromArray(
						[
							$elm$html$Html$Attributes$class('battle-choice-main'),
							$elm$html$Html$Events$onClick(
							$author$project$Main$ToggleBattleCard(card.b)),
							$elm$html$Html$Attributes$disabled(
							$author$project$Main$battleLocked(model) || unavailable)
						]),
					_List_fromArray(
						[
							isSelected ? A2(
							$elm$html$Html$span,
							_List_fromArray(
								[
									$elm$html$Html$Attributes$class('battle-slot-number')
								]),
							_List_fromArray(
								[
									$elm$html$Html$text(
									$elm$core$String$fromInt(
										1 + A2(
											$elm$core$Maybe$withDefault,
											_Utils_Tuple2(0, ''),
											selectedIndex).a))
								])) : A2(
							$elm$html$Html$span,
							_List_fromArray(
								[
									$elm$html$Html$Attributes$class('battle-choice-mark')
								]),
							_List_fromArray(
								[
									$elm$html$Html$text('+')
								])),
							A2(
							$elm$html$Html$div,
							_List_fromArray(
								[
									$elm$html$Html$Attributes$class('battle-choice-copy')
								]),
							_List_fromArray(
								[
									A2(
									$elm$html$Html$h4,
									_List_Nil,
									_List_fromArray(
										[
											$elm$html$Html$text(card.d)
										])),
									A2(
									$elm$html$Html$span,
									_List_fromArray(
										[
											$elm$html$Html$Attributes$class('rarity-label')
										]),
									_List_fromArray(
										[
											$elm$html$Html$text(
											$author$project$Main$rarityToString(card.j) + (' · ' + ($elm$core$String$fromInt(
												$author$project$Main$rarityCost(card.j)) + ' cost')))
										])),
									A2(
									$elm$html$Html$span,
									_List_fromArray(
										[
											$elm$html$Html$Attributes$class('battle-choice-stats')
										]),
									_List_fromArray(
										[
											$elm$html$Html$text(
											'HP ' + ($elm$core$String$fromInt(card.c.I) + (' · ATK ' + ($elm$core$String$fromInt(card.c.R) + (' · DEF ' + ($elm$core$String$fromInt(card.c.S) + (' · SPA ' + ($elm$core$String$fromInt(card.c.ar) + (' · SPDEF ' + ($elm$core$String$fromInt(card.c.as) + (' · SPE ' + $elm$core$String$fromInt(card.c.am))))))))))))
										]))
								]))
						])),
					function () {
					if (selectedIndex.$ === 1) {
						return $elm$html$Html$text('');
					} else {
						var _v1 = selectedIndex.a;
						var index = _v1.a;
						return A2(
							$elm$html$Html$div,
							_List_fromArray(
								[
									$elm$html$Html$Attributes$class('battle-order-actions')
								]),
							_List_fromArray(
								[
									A2(
									$elm$html$Html$button,
									_List_fromArray(
										[
											$elm$html$Html$Attributes$class('order-button'),
											$elm$html$Html$Events$onClick(
											A2($author$project$Main$MoveBattleCard, card.b, -1)),
											$elm$html$Html$Attributes$disabled(
											$author$project$Main$battleLocked(model) || (!index)),
											$elm$html$Html$Attributes$title('Move this card earlier')
										]),
									_List_fromArray(
										[
											$elm$html$Html$text('↑')
										])),
									A2(
									$elm$html$Html$button,
									_List_fromArray(
										[
											$elm$html$Html$Attributes$class('order-button'),
											$elm$html$Html$Events$onClick(
											A2($author$project$Main$MoveBattleCard, card.b, 1)),
											$elm$html$Html$Attributes$disabled(
											$author$project$Main$battleLocked(model) || _Utils_eq(
												index,
												$elm$core$List$length(selection) - 1)),
											$elm$html$Html$Attributes$title('Move this card later')
										]),
									_List_fromArray(
										[
											$elm$html$Html$text('↓')
										]))
								]));
					}
				}()
				]));
	});
var $author$project$Main$BattleWaitingForResult = 5;
var $author$project$Main$viewBattlePage = function (model) {
	var inProgress = $author$project$Main$battleLocked(model);
	var chosen = $author$project$Main$battleDeck(model);
	var deckCost = $elm$core$List$sum(
		A2(
			$elm$core$List$map,
			A2(
				$elm$core$Basics$composeR,
				function ($) {
					return $.j;
				},
				$author$project$Main$rarityCost),
			chosen));
	var deckErrors = $author$project$Main$validateBattleDeck(chosen);
	return A2(
		$elm$html$Html$section,
		_List_fromArray(
			[
				$elm$html$Html$Attributes$class('page-content battle-page')
			]),
		_List_fromArray(
			[
				A2(
				$elm$html$Html$div,
				_List_fromArray(
					[
						$elm$html$Html$Attributes$class('section-heading battle-heading')
					]),
				_List_fromArray(
					[
						A2(
						$elm$html$Html$div,
						_List_Nil,
						_List_fromArray(
							[
								A2(
								$elm$html$Html$h2,
								_List_Nil,
								_List_fromArray(
									[
										$elm$html$Html$text('Battle')
									]))
							])),
						A2(
						$elm$html$Html$div,
						_List_fromArray(
							[
								$elm$html$Html$Attributes$class('battle-heading-actions')
							]),
						_List_fromArray(
							[
								A2(
								$elm$html$Html$button,
								_List_fromArray(
									[
										$elm$html$Html$Attributes$class('button button-outline battle-guide-toggle'),
										$elm$html$Html$Events$onClick($author$project$Main$ToggleBattleGuide),
										A2(
										$elm$html$Html$Attributes$attribute,
										'aria-expanded',
										model.aP ? 'true' : 'false')
									]),
								_List_fromArray(
									[
										$elm$html$Html$text('Guide')
									])),
								A2(
								$elm$html$Html$span,
								_List_fromArray(
									[
										$elm$html$Html$Attributes$class('trade-mark'),
										A2($elm$html$Html$Attributes$attribute, 'aria-hidden', 'true')
									]),
								_List_fromArray(
									[
										$elm$html$Html$text('⚔')
									]))
							]))
					])),
				model.aP ? $author$project$Main$viewBattleGuide : $elm$html$Html$text(''),
				A2(
				$elm$html$Html$div,
				_List_fromArray(
					[
						$elm$html$Html$Attributes$class('battle-columns')
					]),
				_List_fromArray(
					[
						A2(
						$elm$html$Html$section,
						_List_fromArray(
							[
								$elm$html$Html$Attributes$class('panel deck-builder')
							]),
						_List_fromArray(
							[
								A2(
								$elm$html$Html$div,
								_List_fromArray(
									[
										$elm$html$Html$Attributes$class('panel-heading')
									]),
								_List_fromArray(
									[
										A2(
										$elm$html$Html$div,
										_List_Nil,
										_List_fromArray(
											[
												A2(
												$elm$html$Html$h3,
												_List_Nil,
												_List_fromArray(
													[
														$elm$html$Html$text('Your deck')
													]))
											])),
										A2(
										$elm$html$Html$span,
										_List_fromArray(
											[
												$elm$html$Html$Attributes$class(
												(($elm$core$List$length(chosen) === 6) && (deckCost <= 20)) ? 'deck-count valid' : 'deck-count')
											]),
										_List_fromArray(
											[
												$elm$html$Html$text(
												$elm$core$String$fromInt(
													$elm$core$List$length(chosen)) + (' / 6 · ' + ($elm$core$String$fromInt(deckCost) + ' / 20 cost')))
											]))
									])),
								$elm$core$List$isEmpty(model.e) ? A2(
								$elm$html$Html$div,
								_List_fromArray(
									[
										$elm$html$Html$Attributes$class('empty-state deck-empty')
									]),
								_List_fromArray(
									[
										A2(
										$elm$html$Html$h3,
										_List_Nil,
										_List_fromArray(
											[
												$elm$html$Html$text('No cards yet')
											])),
										A2(
										$elm$html$Html$button,
										_List_fromArray(
											[
												$elm$html$Html$Attributes$class('button button-outline'),
												$elm$html$Html$Events$onClick(
												$author$project$Main$ChangeTab(0))
											]),
										_List_fromArray(
											[
												$elm$html$Html$text('Draw pack')
											]))
									])) : A2(
								$elm$html$Html$div,
								_List_fromArray(
									[
										$elm$html$Html$Attributes$class('battle-card-picker')
									]),
								A2(
									$elm$core$List$map,
									$author$project$Main$viewBattleCardChoice(model),
									model.e)),
								$elm$core$List$isEmpty(deckErrors) ? $elm$html$Html$text('') : A2(
								$elm$html$Html$ul,
								_List_fromArray(
									[
										$elm$html$Html$Attributes$class('deck-errors')
									]),
								A2(
									$elm$core$List$map,
									function (error) {
										return A2(
											$elm$html$Html$li,
											_List_Nil,
											_List_fromArray(
												[
													$elm$html$Html$text(error)
												]));
									},
									deckErrors)),
								A2(
								$elm$html$Html$div,
								_List_fromArray(
									[
										$elm$html$Html$Attributes$class('battle-start-row')
									]),
								_List_fromArray(
									[
										A2(
										$elm$html$Html$button,
										_List_fromArray(
											[
												$elm$html$Html$Attributes$class('button button-gold'),
												$elm$html$Html$Events$onClick($author$project$Main$StartBattle),
												$elm$html$Html$Attributes$disabled(
												inProgress || ((!$elm$core$List$isEmpty(deckErrors)) || _Utils_eq(model.i, $elm$core$Maybe$Nothing)))
											]),
										_List_fromArray(
											[
												$elm$html$Html$text(
												$author$project$Main$battleActionLabel(model))
											])),
										_Utils_eq(model.i, $elm$core$Maybe$Nothing) ? A2(
										$elm$html$Html$button,
										_List_fromArray(
											[
												$elm$html$Html$Attributes$class('button button-outline'),
												$elm$html$Html$Events$onClick(
												$author$project$Main$ChangeTab(1))
											]),
										_List_fromArray(
											[
												$elm$html$Html$text('Connect')
											])) : $elm$html$Html$text('')
									]))
							])),
						A2(
						$elm$html$Html$section,
						_List_fromArray(
							[
								$elm$html$Html$Attributes$class('panel battle-status-panel')
							]),
						_List_fromArray(
							[
								A2(
								$elm$html$Html$h3,
								_List_Nil,
								_List_fromArray(
									[
										$elm$html$Html$text(
										$author$project$Main$battlePhaseLabel(model))
									])),
								A2(
								$elm$core$List$member,
								model.g,
								_List_fromArray(
									[3, 4, 5])) ? A2(
								$elm$html$Html$div,
								_List_fromArray(
									[
										$elm$html$Html$Attributes$class('battle-resolving'),
										A2($elm$html$Html$Attributes$attribute, 'role', 'status'),
										A2($elm$html$Html$Attributes$attribute, 'aria-live', 'polite')
									]),
								_List_fromArray(
									[
										A2(
										$elm$html$Html$span,
										_List_fromArray(
											[
												$elm$html$Html$Attributes$class('battle-resolving-sigil'),
												A2($elm$html$Html$Attributes$attribute, 'aria-hidden', 'true')
											]),
										_List_fromArray(
											[
												$elm$html$Html$text('⚔')
											])),
										A2(
										$elm$html$Html$strong,
										_List_fromArray(
											[
												$elm$html$Html$Attributes$class('battle-resolving-copy')
											]),
										_List_fromArray(
											[
												$elm$html$Html$text(
												$author$project$Main$battleAnimationLabel(model.g))
											])),
										A2(
										$elm$html$Html$div,
										_List_fromArray(
											[
												$elm$html$Html$Attributes$class('battle-resolving-slots'),
												A2($elm$html$Html$Attributes$attribute, 'aria-hidden', 'true')
											]),
										A2(
											$elm$core$List$map,
											function (slot) {
												return A2(
													$elm$html$Html$span,
													_List_fromArray(
														[
															$elm$html$Html$Attributes$class('battle-resolving-slot')
														]),
													_List_fromArray(
														[
															$elm$html$Html$text(slot)
														]));
											},
											_List_fromArray(
												['1', '2', '3', '4', '5', '6'])))
									])) : $elm$html$Html$text(''),
								(model.n === '') ? $elm$html$Html$text('') : A2(
								$elm$html$Html$p,
								_List_fromArray(
									[
										$elm$html$Html$Attributes$class('battle-error')
									]),
								_List_fromArray(
									[
										$elm$html$Html$text(model.n)
									])),
								$elm$core$List$isEmpty(model.D) ? $elm$html$Html$text('') : A2(
								$elm$html$Html$div,
								_List_fromArray(
									[
										$elm$html$Html$Attributes$class('opponent-deck')
									]),
								_List_fromArray(
									[
										A2(
										$elm$html$Html$h4,
										_List_Nil,
										_List_fromArray(
											[
												$elm$html$Html$text('Opponent deck')
											])),
										A2(
										$elm$html$Html$ul,
										_List_Nil,
										A2(
											$elm$core$List$map,
											function (card) {
												return A2(
													$elm$html$Html$li,
													_List_Nil,
													_List_fromArray(
														[
															$elm$html$Html$text(
															card.d + (' · ' + $author$project$Main$rarityToString(card.j)))
														]));
											},
											model.D))
									])),
								$elm$core$List$isEmpty(model.F) ? $elm$html$Html$text('') : A2(
								$elm$html$Html$div,
								_List_fromArray(
									[
										$elm$html$Html$Attributes$class('outbox-notice')
									]),
								_List_fromArray(
									[
										A2(
										$elm$html$Html$p,
										_List_Nil,
										_List_fromArray(
											[
												$elm$html$Html$text(
												$elm$core$String$fromInt(
													$elm$core$List$length(model.F)) + ' prize pending · reconnect to retry')
											]))
									]))
							]))
					])),
				$author$project$Main$viewBattleResult(model)
			]));
};
var $elm$html$Html$input = _VirtualDom_node('input');
var $author$project$Main$ConnectToDevice = function (a) {
	return {$: 9, a: a};
};
var $author$project$Main$viewDevice = function (device) {
	return A2(
		$elm$html$Html$li,
		_List_fromArray(
			[
				$elm$html$Html$Attributes$class('device-row')
			]),
		_List_fromArray(
			[
				A2(
				$elm$html$Html$div,
				_List_Nil,
				_List_fromArray(
					[
						A2(
						$elm$html$Html$h3,
						_List_Nil,
						_List_fromArray(
							[
								$elm$html$Html$text(device.d)
							]))
					])),
				A2(
				$elm$html$Html$button,
				_List_fromArray(
					[
						$elm$html$Html$Attributes$class('button button-small button-gold'),
						$elm$html$Html$Events$onClick(
						$author$project$Main$ConnectToDevice(device.b))
					]),
				_List_fromArray(
					[
						$elm$html$Html$text('Connect')
					]))
			]));
};
var $author$project$Main$ScanDevices = {$: 6};
var $author$project$Main$StartAdvertising = {$: 12};
var $author$project$Main$StartTrade = {$: 18};
var $author$project$Main$CancelTrade = {$: 21};
var $author$project$Main$ConfirmTrade = {$: 20};
var $author$project$Main$viewTradeSide = F2(
	function (heading, cards) {
		return A2(
			$elm$html$Html$section,
			_List_fromArray(
				[
					$elm$html$Html$Attributes$class('trade-side')
				]),
			_List_fromArray(
				[
					A2(
					$elm$html$Html$h4,
					_List_Nil,
					_List_fromArray(
						[
							$elm$html$Html$text(heading)
						])),
					$elm$core$List$isEmpty(cards) ? A2(
					$elm$html$Html$p,
					_List_fromArray(
						[
							$elm$html$Html$Attributes$class('muted small')
						]),
					_List_fromArray(
						[
							$elm$html$Html$text('None')
						])) : A2(
					$elm$html$Html$ul,
					_List_Nil,
					A2(
						$elm$core$List$map,
						function (card) {
							return A2(
								$elm$html$Html$li,
								_List_Nil,
								_List_fromArray(
									[
										A2(
										$elm$html$Html$span,
										_List_Nil,
										_List_fromArray(
											[
												$elm$html$Html$text(card.d)
											])),
										A2(
										$elm$html$Html$span,
										_List_fromArray(
											[
												$elm$html$Html$Attributes$class('trade-card-rarity')
											]),
										_List_fromArray(
											[
												$elm$html$Html$text(
												$author$project$Main$rarityToString(card.j))
											])),
										A2(
										$elm$html$Html$span,
										_List_fromArray(
											[
												$elm$html$Html$Attributes$class('trade-card-stats')
											]),
										_List_fromArray(
											[
												$elm$html$Html$text(
												$elm$core$String$fromInt(card.c.I) + (' HP · ' + ($elm$core$String$fromInt(card.c.R) + (' ATK · ' + ($elm$core$String$fromInt(card.c.S) + ' DEF')))))
											]))
									]));
						},
						cards))
				]));
	});
var $author$project$Main$SendTradeCounter = {$: 19};
var $author$project$Main$cardsFromIds = F2(
	function (cardIds, collection) {
		return A2(
			$elm$core$List$filterMap,
			function (cardId) {
				return $elm$core$List$head(
					A2(
						$elm$core$List$filter,
						function (card) {
							return _Utils_eq(card.b, cardId);
						},
						collection));
			},
			cardIds);
	});
var $author$project$Main$selectedTradeCards = function (model) {
	return A2($author$project$Main$cardsFromIds, model.m, model.e);
};
var $author$project$Main$viewTradeSession = function (model) {
	return A2(
		$elm$html$Html$section,
		_List_fromArray(
			[
				$elm$html$Html$Attributes$class('panel trade-session-panel')
			]),
		_List_fromArray(
			[
				A2(
				$elm$html$Html$div,
				_List_fromArray(
					[
						$elm$html$Html$Attributes$class('panel-heading')
					]),
				_List_fromArray(
					[
						A2(
						$elm$html$Html$div,
						_List_Nil,
						_List_fromArray(
							[
								A2(
								$elm$html$Html$h3,
								_List_Nil,
								_List_fromArray(
									[
										$elm$html$Html$text('Exchange')
									]))
							])),
						A2(
						$elm$html$Html$span,
						_List_fromArray(
							[
								$elm$html$Html$Attributes$class('pack-count')
							]),
						_List_fromArray(
							[
								$elm$html$Html$text(
								function () {
									var _v0 = model.h;
									if (_v0.$ === 1) {
										return 'NO ACTIVE TRADE';
									} else {
										var session = _v0.a;
										var _v1 = session.k;
										switch (_v1) {
											case 0:
												return 'OFFER SENT';
											case 1:
												return 'YOUR TURN';
											case 2:
												return 'AWAITING CONFIRM';
											case 3:
												return 'REVIEW';
											case 4:
												return 'COMPLETING';
											default:
												return 'CANCELLING';
										}
									}
								}())
							]))
					])),
				function () {
				var _v2 = model.h;
				if (_v2.$ === 1) {
					return A2(
						$elm$html$Html$div,
						_List_fromArray(
							[
								$elm$html$Html$Attributes$class('trade-session-empty')
							]),
						_List_fromArray(
							[
								A2(
								$elm$html$Html$button,
								_List_fromArray(
									[
										$elm$html$Html$Attributes$class('button button-gold'),
										$elm$html$Html$Events$onClick($author$project$Main$StartTrade),
										$elm$html$Html$Attributes$disabled(
										$elm$core$List$isEmpty(model.m) || _Utils_eq(model.i, $elm$core$Maybe$Nothing))
									]),
								_List_fromArray(
									[
										$elm$html$Html$text(
										$elm$core$List$isEmpty(model.m) ? 'Select cards' : ('Offer ' + $elm$core$String$fromInt(
											$elm$core$List$length(model.m))))
									]))
							]));
				} else {
					var session = _v2.a;
					var _v3 = function () {
						var _v4 = session.k;
						if (_v4 === 1) {
							return _Utils_Tuple2(
								$author$project$Main$selectedTradeCards(model),
								session.v);
						} else {
							return _Utils_Tuple2(session.p, session.v);
						}
					}();
					var yourCards = _v3.a;
					var theirCards = _v3.b;
					return A2(
						$elm$html$Html$div,
						_List_Nil,
						_List_fromArray(
							[
								A2(
								$elm$html$Html$div,
								_List_fromArray(
									[
										$elm$html$Html$Attributes$class('trade-exchange-summary')
									]),
								_List_fromArray(
									[
										A2($author$project$Main$viewTradeSide, 'Your cards', yourCards),
										A2(
										$elm$html$Html$span,
										_List_fromArray(
											[
												$elm$html$Html$Attributes$class('trade-exchange-mark'),
												A2($elm$html$Html$Attributes$attribute, 'aria-hidden', 'true')
											]),
										_List_fromArray(
											[
												$elm$html$Html$text('⇄')
											])),
										A2($author$project$Main$viewTradeSide, 'Their cards', theirCards)
									])),
								A2(
								$elm$html$Html$p,
								_List_fromArray(
									[
										$elm$html$Html$Attributes$class('muted trade-session-status')
									]),
								_List_fromArray(
									[
										$elm$html$Html$text(
										function () {
											var _v5 = session.k;
											switch (_v5) {
												case 0:
													return 'Waiting for their return';
												case 1:
													return 'Choose return cards';
												case 2:
													return 'Waiting for confirmation';
												case 3:
													return 'Review and confirm';
												case 4:
													return 'Completing...';
												default:
													return 'Cancelling...';
											}
										}())
									])),
								A2(
								$elm$html$Html$div,
								_List_fromArray(
									[
										$elm$html$Html$Attributes$class('trade-session-actions')
									]),
								_List_fromArray(
									[
										function () {
										var _v6 = session.k;
										switch (_v6) {
											case 1:
												return A2(
													$elm$html$Html$button,
													_List_fromArray(
														[
															$elm$html$Html$Attributes$class('button button-gold'),
															$elm$html$Html$Events$onClick($author$project$Main$SendTradeCounter),
															$elm$html$Html$Attributes$disabled(
															$elm$core$List$isEmpty(model.m) || _Utils_eq(model.i, $elm$core$Maybe$Nothing))
														]),
													_List_fromArray(
														[
															$elm$html$Html$text(
															'Offer ' + $elm$core$String$fromInt(
																$elm$core$List$length(model.m)))
														]));
											case 3:
												return A2(
													$elm$html$Html$button,
													_List_fromArray(
														[
															$elm$html$Html$Attributes$class('button button-gold'),
															$elm$html$Html$Events$onClick($author$project$Main$ConfirmTrade)
														]),
													_List_fromArray(
														[
															$elm$html$Html$text('Confirm trade')
														]));
											case 4:
												return $elm$html$Html$text('');
											case 5:
												return $elm$html$Html$text('');
											default:
												return $elm$html$Html$text('');
										}
									}(),
										((session.k === 4) || (session.k === 5)) ? $elm$html$Html$text('') : A2(
										$elm$html$Html$button,
										_List_fromArray(
											[
												$elm$html$Html$Attributes$class('button button-quiet'),
												$elm$html$Html$Events$onClick($author$project$Main$CancelTrade)
											]),
										_List_fromArray(
											[
												$elm$html$Html$text('Cancel')
											]))
									]))
							]));
				}
			}()
			]));
};
var $author$project$Main$SetAdvertisingName = function (a) {
	return {$: 13, a: a};
};
var $author$project$Main$ToggleTradeCard = function (a) {
	return {$: 17, a: a};
};
var $author$project$Main$tradeCardsAvailable = F2(
	function (model, cards) {
		return A2(
			$elm$core$List$all,
			function (card) {
				return A2(
					$elm$core$List$any,
					function (owned) {
						return _Utils_eq(owned.b, card.b) && _Utils_eq(owned, card);
					},
					model.e) && ((!($author$project$Main$battleLocked(model) && A2($elm$core$List$member, card.b, model.o))) && (!A2(
					$elm$core$List$any,
					function (entry) {
						return _Utils_eq(entry.x.b, card.b);
					},
					model.G)));
			},
			cards);
	});
var $author$project$Main$viewTradeCardOption = F2(
	function (model, card) {
		var isSelected = A2($elm$core$List$member, card.b, model.m);
		var canSelect = A2(
			$elm$core$Maybe$withDefault,
			true,
			A2(
				$elm$core$Maybe$map,
				function (session) {
					return session.k === 1;
				},
				model.h));
		return A2(
			$elm$html$Html$div,
			_List_fromArray(
				[
					$elm$html$Html$Attributes$class('trade-card-option')
				]),
			_List_fromArray(
				[
					A2($author$project$Main$viewCard, model, card),
					A2(
					$elm$html$Html$button,
					_List_fromArray(
						[
							$elm$html$Html$Attributes$class(
							isSelected ? 'button button-small button-gold trade-card-toggle' : 'button button-small button-outline trade-card-toggle'),
							$elm$html$Html$Events$onClick(
							$author$project$Main$ToggleTradeCard(card.b)),
							$elm$html$Html$Attributes$disabled(
							(!canSelect) || (!A2(
								$author$project$Main$tradeCardsAvailable,
								model,
								_List_fromArray(
									[card]))))
						]),
					_List_fromArray(
						[
							$elm$html$Html$text(
							isSelected ? 'Remove from offer' : 'Add to offer')
						]))
				]));
	});
var $author$project$Main$ApplyAdvertisingName = {$: 14};
var $author$project$Main$DisconnectFromPlayer = {$: 10};
var $author$project$Main$viewTradingPage = F2(
	function (model, connectedName) {
		return A2(
			$elm$html$Html$section,
			_List_fromArray(
				[
					$elm$html$Html$Attributes$class('page-content')
				]),
			_List_fromArray(
				[
					A2(
					$elm$html$Html$div,
					_List_fromArray(
						[
							$elm$html$Html$Attributes$class('section-heading page-heading')
						]),
					_List_fromArray(
						[
							A2(
							$elm$html$Html$div,
							_List_Nil,
							_List_fromArray(
								[
									A2(
									$elm$html$Html$h2,
									_List_Nil,
									_List_fromArray(
										[
											$elm$html$Html$text('Trade')
										]))
								])),
							A2(
							$elm$html$Html$span,
							_List_fromArray(
								[
									$elm$html$Html$Attributes$class('trade-mark')
								]),
							_List_fromArray(
								[
									$elm$html$Html$text('⌁')
								]))
						])),
					A2(
					$elm$html$Html$div,
					_List_fromArray(
						[
							$elm$html$Html$Attributes$class('panel trade-panel')
						]),
					_List_fromArray(
						[
							A2(
							$elm$html$Html$div,
							_List_fromArray(
								[
									$elm$html$Html$Attributes$class('panel-heading')
								]),
							_List_fromArray(
								[
									A2(
									$elm$html$Html$h3,
									_List_Nil,
									_List_fromArray(
										[
											$elm$html$Html$text('Connection')
										])),
									A2(
									$elm$html$Html$span,
									_List_fromArray(
										[
											$elm$html$Html$Attributes$class('pack-count')
										]),
									_List_fromArray(
										[
											$elm$html$Html$text(
											_Utils_eq(model.i, $elm$core$Maybe$Nothing) ? 'NOT CONNECTED' : 'CONNECTED')
										]))
								])),
							A2(
							$elm$html$Html$div,
							_List_fromArray(
								[
									$elm$html$Html$Attributes$class('connection-card')
								]),
							_List_fromArray(
								[
									A2(
									$elm$html$Html$span,
									_List_fromArray(
										[
											$elm$html$Html$Attributes$class(
											_Utils_eq(model.i, $elm$core$Maybe$Nothing) ? 'connection-indicator' : 'connection-indicator connected')
										]),
									_List_Nil),
									A2(
									$elm$html$Html$div,
									_List_fromArray(
										[
											$elm$html$Html$Attributes$class('connection-card-copy')
										]),
									_List_fromArray(
										[
											A2(
											$elm$html$Html$h3,
											_List_Nil,
											_List_fromArray(
												[
													$elm$html$Html$text(connectedName)
												]))
										])),
									function () {
									var _v0 = model.i;
									if (!_v0.$) {
										return A2(
											$elm$html$Html$button,
											_List_fromArray(
												[
													$elm$html$Html$Attributes$class('button button-small button-outline'),
													$elm$html$Html$Events$onClick($author$project$Main$DisconnectFromPlayer),
													$elm$html$Html$Attributes$disabled(model.av === 'Disconnecting...')
												]),
											_List_fromArray(
												[
													$elm$html$Html$text('Disconnect')
												]));
									} else {
										return $elm$html$Html$text('');
									}
								}()
								])),
							A2(
							$elm$html$Html$div,
							_List_fromArray(
								[
									$elm$html$Html$Attributes$class('advertising-name-panel')
								]),
							_List_fromArray(
								[
									A2(
									$elm$html$Html$label,
									_List_fromArray(
										[
											$elm$html$Html$Attributes$class('advertising-name-label'),
											A2($elm$html$Html$Attributes$attribute, 'for', 'advertising-name')
										]),
									_List_fromArray(
										[
											$elm$html$Html$text('Player name')
										])),
									A2(
									$elm$html$Html$div,
									_List_fromArray(
										[
											$elm$html$Html$Attributes$class('advertising-name-control')
										]),
									_List_fromArray(
										[
											A2(
											$elm$html$Html$input,
											_List_fromArray(
												[
													$elm$html$Html$Attributes$class('advertising-name-input'),
													A2($elm$html$Html$Attributes$attribute, 'id', 'advertising-name'),
													A2($elm$html$Html$Attributes$attribute, 'type', 'text'),
													A2($elm$html$Html$Attributes$attribute, 'maxlength', '12'),
													A2($elm$html$Html$Attributes$attribute, 'aria-label', 'Player name'),
													$elm$html$Html$Attributes$value(model.z),
													$elm$html$Html$Events$onInput($author$project$Main$SetAdvertisingName)
												]),
											_List_Nil),
											A2(
											$elm$html$Html$button,
											_List_fromArray(
												[
													$elm$html$Html$Attributes$class('button button-small button-gold'),
													$elm$html$Html$Events$onClick($author$project$Main$ApplyAdvertisingName),
													$elm$html$Html$Attributes$disabled(
													$elm$core$String$isEmpty(
														$elm$core$String$trim(model.z)) || (_Utils_cmp(
														$author$project$Main$utf8ByteLength(model.z),
														$author$project$Main$maxAdvertisingNameBytes) > 0))
												]),
											_List_fromArray(
												[
													$elm$html$Html$text('Save')
												]))
										])),
									A2(
									$elm$html$Html$span,
									_List_fromArray(
										[
											$elm$html$Html$Attributes$class('advertising-name-count')
										]),
									_List_fromArray(
										[
											$elm$html$Html$text(
											$elm$core$String$fromInt(
												$author$project$Main$utf8ByteLength(model.z)) + (' / ' + ($elm$core$String$fromInt($author$project$Main$maxAdvertisingNameBytes) + ' bytes')))
										]))
								])),
							A2(
							$elm$html$Html$div,
							_List_fromArray(
								[
									$elm$html$Html$Attributes$class('trade-actions')
								]),
							_List_fromArray(
								[
									A2(
									$elm$html$Html$button,
									_List_fromArray(
										[
											$elm$html$Html$Attributes$class('button button-outline'),
											$elm$html$Html$Events$onClick($author$project$Main$ScanDevices),
											$elm$html$Html$Attributes$disabled(model.aq)
										]),
									_List_fromArray(
										[
											$elm$html$Html$text(
											model.aq ? 'Searching...' : 'Find players')
										])),
									A2(
									$elm$html$Html$button,
									_List_fromArray(
										[
											$elm$html$Html$Attributes$class('button button-quiet'),
											$elm$html$Html$Events$onClick($author$project$Main$StartAdvertising),
											$elm$html$Html$Attributes$disabled(model.aw === 'Starting...')
										]),
									_List_fromArray(
										[
											$elm$html$Html$text('Restart')
										]))
								])),
							$elm$core$List$isEmpty(model.aa) ? $elm$html$Html$text('') : A2(
							$elm$html$Html$ul,
							_List_fromArray(
								[
									$elm$html$Html$Attributes$class('device-list')
								]),
							A2($elm$core$List$map, $author$project$Main$viewDevice, model.aa))
						])),
					$author$project$Main$viewTradeSession(model),
					A2(
					$elm$html$Html$section,
					_List_fromArray(
						[
							$elm$html$Html$Attributes$class('collection-section')
						]),
					_List_fromArray(
						[
							A2(
							$elm$html$Html$div,
							_List_fromArray(
								[
									$elm$html$Html$Attributes$class('section-heading')
								]),
							_List_fromArray(
								[
									A2(
									$elm$html$Html$div,
									_List_Nil,
									_List_fromArray(
										[
											A2(
											$elm$html$Html$h2,
											_List_Nil,
											_List_fromArray(
												[
													$elm$html$Html$text(
													A2(
														$elm$core$Maybe$withDefault,
														false,
														A2(
															$elm$core$Maybe$map,
															function (session) {
																return session.k === 1;
															},
															model.h)) ? 'Choose return cards' : 'Your cards')
												]))
										])),
									A2(
									$elm$html$Html$span,
									_List_fromArray(
										[
											$elm$html$Html$Attributes$class('collection-count')
										]),
									_List_fromArray(
										[
											$elm$html$Html$text(
											$elm$core$String$fromInt(
												$elm$core$List$length(model.m)) + (' selected · ' + ($elm$core$String$fromInt(
												$elm$core$List$length(model.e)) + ' cards')))
										]))
								])),
							$elm$core$List$isEmpty(model.e) ? A2(
							$elm$html$Html$div,
							_List_fromArray(
								[
									$elm$html$Html$Attributes$class('empty-state')
								]),
							_List_fromArray(
								[
									A2(
									$elm$html$Html$h3,
									_List_Nil,
									_List_fromArray(
										[
											$elm$html$Html$text('No cards to trade')
										])),
									A2(
									$elm$html$Html$button,
									_List_fromArray(
										[
											$elm$html$Html$Attributes$class('button button-outline'),
											$elm$html$Html$Events$onClick(
											$author$project$Main$ChangeTab(0))
										]),
									_List_fromArray(
										[
											$elm$html$Html$text('Draw pack')
										]))
								])) : A2(
							$elm$html$Html$div,
							_List_fromArray(
								[
									$elm$html$Html$Attributes$class('card-grid trade-card-grid')
								]),
							A2(
								$elm$core$List$map,
								$author$project$Main$viewTradeCardOption(model),
								model.e))
						]))
				]));
	});
var $author$project$Main$viewStat = F2(
	function (label, value) {
		return A2(
			$elm$html$Html$div,
			_List_fromArray(
				[
					$elm$html$Html$Attributes$class('stat')
				]),
			_List_fromArray(
				[
					A2(
					$elm$html$Html$span,
					_List_fromArray(
						[
							$elm$html$Html$Attributes$class('stat-label')
						]),
					_List_fromArray(
						[
							$elm$html$Html$text(label)
						])),
					A2(
					$elm$html$Html$span,
					_List_fromArray(
						[
							$elm$html$Html$Attributes$class('stat-value')
						]),
					_List_fromArray(
						[
							$elm$html$Html$text(
							$elm$core$String$fromInt(value))
						]))
				]));
	});
var $author$project$Main$OfferCard = function (a) {
	return {$: 16, a: a};
};
var $author$project$Main$DiscardCard = function (a) {
	return {$: 3, a: a};
};
var $author$project$Main$tokensForRarity = function (rarity) {
	switch (rarity) {
		case 0:
			return 1;
		case 1:
			return 2;
		case 2:
			return 4;
		case 3:
			return 8;
		default:
			return 15;
	}
};
var $author$project$Main$CloseCardDetails = {$: 30};
var $author$project$Main$viewCardDetails = F2(
	function (model, card) {
		var selectedForOffer = A2($elm$core$List$member, card.b, model.m);
		var battleCardLocked = $author$project$Main$battleLocked(model) && A2($elm$core$List$member, card.b, model.o);
		var matchingTrade = $elm$core$List$head(
			A2(
				$elm$core$List$filter,
				function (entry) {
					return _Utils_eq(entry.x.b, card.b);
				},
				model.G));
		var queuedForAnotherPlayer = A2(
			$elm$core$Maybe$withDefault,
			false,
			A2(
				$elm$core$Maybe$map,
				function (entry) {
					var _v1 = model.i;
					if (!_v1.$) {
						var device = _v1.a;
						return !_Utils_eq(device.b, entry.l);
					} else {
						return true;
					}
				},
				matchingTrade));
		var isPending = _Utils_eq(
			model.A,
			$elm$core$Maybe$Just(card.b)) || A2(
			$elm$core$Maybe$withDefault,
			false,
			A2(
				$elm$core$Maybe$map,
				function (session) {
					return A2(
						$elm$core$List$any,
						function (offered) {
							return _Utils_eq(offered.b, card.b);
						},
						session.p);
				},
				model.h));
		return A2(
			$elm$html$Html$div,
			_List_fromArray(
				[
					$elm$html$Html$Attributes$class('card-modal-backdrop')
				]),
			_List_fromArray(
				[
					A2(
					$elm$html$Html$section,
					_List_fromArray(
						[
							$elm$html$Html$Attributes$class(
							'card-modal rarity-' + $elm$core$String$toLower(
								$author$project$Main$rarityToString(card.j)))
						]),
					_List_fromArray(
						[
							A2(
							$elm$html$Html$div,
							_List_fromArray(
								[
									$elm$html$Html$Attributes$class('modal-heading')
								]),
							_List_fromArray(
								[
									A2(
									$elm$html$Html$div,
									_List_Nil,
									_List_fromArray(
										[
											A2(
											$elm$html$Html$p,
											_List_fromArray(
												[
													$elm$html$Html$Attributes$class('eyebrow')
												]),
											_List_fromArray(
												[
													$elm$html$Html$text(
													$author$project$Main$rarityToString(card.j) + ' CARD')
												])),
											A2(
											$elm$html$Html$h2,
											_List_Nil,
											_List_fromArray(
												[
													$elm$html$Html$text(card.d)
												]))
										])),
									A2(
									$elm$html$Html$button,
									_List_fromArray(
										[
											$elm$html$Html$Attributes$class('modal-close'),
											$elm$html$Html$Events$onClick($author$project$Main$CloseCardDetails),
											$elm$html$Html$Attributes$title('Close card details')
										]),
									_List_fromArray(
										[
											$elm$html$Html$text('×')
										]))
								])),
							A2(
							$elm$html$Html$div,
							_List_fromArray(
								[
									$elm$html$Html$Attributes$class('modal-card-content')
								]),
							_List_fromArray(
								[
									A2(
									$elm$html$Html$div,
									_List_fromArray(
										[
											$elm$html$Html$Attributes$class('modal-art')
										]),
									function () {
										var _v0 = card.N;
										if (!_v0.$) {
											var imageUrl = _v0.a;
											return _List_fromArray(
												[
													A2(
													$elm$html$Html$img,
													_List_fromArray(
														[
															$elm$html$Html$Attributes$src(imageUrl),
															$elm$html$Html$Attributes$alt(card.d + ' card art')
														]),
													_List_Nil)
												]);
										} else {
											return _List_fromArray(
												[
													A2(
													$elm$html$Html$span,
													_List_fromArray(
														[
															$elm$html$Html$Attributes$class('card-art-sigil')
														]),
													_List_fromArray(
														[
															$elm$html$Html$text('✦')
														])),
													A2(
													$elm$html$Html$span,
													_List_fromArray(
														[
															$elm$html$Html$Attributes$class('art-caption')
														]),
													_List_fromArray(
														[
															$elm$html$Html$text(
															$author$project$Main$rarityToString(card.j))
														]))
												]);
										}
									}()),
									A2(
									$elm$html$Html$div,
									_List_fromArray(
										[
											$elm$html$Html$Attributes$class('modal-card-details')
										]),
									_List_fromArray(
										[
											A2(
											$elm$html$Html$div,
											_List_fromArray(
												[
													$elm$html$Html$Attributes$class('stats-row modal-stats')
												]),
											_List_fromArray(
												[
													A2($author$project$Main$viewStat, 'HEALTH', card.c.I),
													A2($author$project$Main$viewStat, 'ATTACK', card.c.R),
													A2($author$project$Main$viewStat, 'DEFENSE', card.c.S),
													A2($author$project$Main$viewStat, 'SP. ATK', card.c.ar),
													A2($author$project$Main$viewStat, 'SP. DEF', card.c.as),
													A2($author$project$Main$viewStat, 'SPEED', card.c.am)
												])),
											A2(
											$elm$html$Html$div,
											_List_fromArray(
												[
													$elm$html$Html$Attributes$class('modal-actions')
												]),
											_List_fromArray(
												[
													A2(
													$elm$html$Html$button,
													_List_fromArray(
														[
															$elm$html$Html$Attributes$class('button button-quiet'),
															$elm$html$Html$Events$onClick(
															$author$project$Main$DiscardCard(card.b)),
															$elm$html$Html$Attributes$disabled(isPending || battleCardLocked),
															$elm$html$Html$Attributes$title(
															'Dismiss for ' + ($elm$core$String$fromInt(
																$author$project$Main$tokensForRarity(card.j)) + ' tokens'))
														]),
													_List_fromArray(
														[
															$elm$html$Html$text(
															'Dismiss +' + ($elm$core$String$fromInt(
																$author$project$Main$tokensForRarity(card.j)) + ' ✧'))
														])),
													A2(
													$elm$html$Html$button,
													_List_fromArray(
														[
															$elm$html$Html$Attributes$class('button button-outline'),
															$elm$html$Html$Events$onClick(
															$author$project$Main$OfferCard(card.b)),
															$elm$html$Html$Attributes$disabled(
															isPending || (A2(
																$elm$core$Maybe$withDefault,
																false,
																A2(
																	$elm$core$Maybe$map,
																	function (session) {
																		return session.k !== 1;
																	},
																	model.h)) || ((!_Utils_eq(model.A, $elm$core$Maybe$Nothing)) || (battleCardLocked || (queuedForAnotherPlayer || (!_Utils_eq(matchingTrade, $elm$core$Maybe$Nothing)))))))
														]),
													_List_fromArray(
														[
															$elm$html$Html$text(
															isPending ? 'Locked in exchange' : (queuedForAnotherPlayer ? 'Queued for other player' : ((!_Utils_eq(matchingTrade, $elm$core$Maybe$Nothing)) ? 'Trade already pending' : (selectedForOffer ? 'Remove from offer' : 'Add to offer'))))
														]))
												]))
										]))
								]))
						]))
				]));
	});
var $author$project$Main$viewSelectedCard = function (model) {
	var _v0 = model.w;
	if (_v0.$ === 1) {
		return $elm$html$Html$text('');
	} else {
		var selectedId = _v0.a;
		return A2(
			$elm$core$Maybe$withDefault,
			$elm$html$Html$text(''),
			A2(
				$elm$core$Maybe$map,
				$author$project$Main$viewCardDetails(model),
				$elm$core$List$head(
					A2(
						$elm$core$List$filter,
						function (card) {
							return _Utils_eq(card.b, selectedId);
						},
						model.e))));
	}
};
var $author$project$Main$view = function (model) {
	var connectedName = A2(
		$elm$core$Maybe$withDefault,
		model.av,
		A2(
			$elm$core$Maybe$map,
			function ($) {
				return $.d;
			},
			model.i));
	var topbarStatus = A2(
		$elm$core$Maybe$withDefault,
		model.aw,
		A2(
			$elm$core$Maybe$map,
			function (device) {
				return 'Connected to ' + device.d;
			},
			model.i));
	var remaining = $author$project$Main$remainingCooldownMs(model);
	var timerProgress = (!remaining) ? 100 : (100 - (((remaining * 100) / $author$project$Main$drawCooldownMs) | 0));
	var drawReady = $author$project$Main$canDraw(model);
	var page = function () {
		var _v0 = model.a_;
		switch (_v0) {
			case 0:
				return A4($author$project$Main$viewCardsPage, model, remaining, drawReady, timerProgress);
			case 1:
				return A2($author$project$Main$viewTradingPage, model, connectedName);
			case 2:
				return $author$project$Main$viewBattlePage(model);
			default:
				return $author$project$Main$viewStatsPage(model);
		}
	}();
	return A2(
		$elm$html$Html$div,
		_List_fromArray(
			[
				$elm$html$Html$Attributes$class('app-shell')
			]),
		_List_fromArray(
			[
				A2(
				$elm$html$Html$header,
				_List_fromArray(
					[
						$elm$html$Html$Attributes$class('topbar')
					]),
				_List_fromArray(
					[
						A2(
						$elm$html$Html$div,
						_List_fromArray(
							[
								$elm$html$Html$Attributes$class('brand')
							]),
						_List_fromArray(
							[
								A2(
								$elm$html$Html$div,
								_List_fromArray(
									[
										$elm$html$Html$Attributes$class('brand-sigil'),
										$elm$html$Html$Attributes$title('Card Vault')
									]),
								_List_fromArray(
									[
										$elm$html$Html$text('✦')
									])),
								A2(
								$elm$html$Html$div,
								_List_Nil,
								_List_fromArray(
									[
										A2(
										$elm$html$Html$h1,
										_List_Nil,
										_List_fromArray(
											[
												$elm$html$Html$text('Card Vault')
											]))
									]))
							])),
						A2(
						$elm$html$Html$div,
						_List_fromArray(
							[
								$elm$html$Html$Attributes$class('topbar-status')
							]),
						_List_fromArray(
							[
								A2(
								$elm$html$Html$span,
								_List_fromArray(
									[
										$elm$html$Html$Attributes$class(
										_Utils_eq(model.i, $elm$core$Maybe$Nothing) ? 'status-dot' : 'status-dot connected'),
										A2($elm$html$Html$Attributes$attribute, 'aria-hidden', 'true')
									]),
								_List_Nil),
								A2(
								$elm$html$Html$span,
								_List_fromArray(
									[
										$elm$html$Html$Attributes$class('topbar-status-label')
									]),
								_List_fromArray(
									[
										$elm$html$Html$text(topbarStatus)
									]))
							]))
					])),
				A2(
				$elm$html$Html$main_,
				_List_fromArray(
					[
						$elm$html$Html$Attributes$class('main-content')
					]),
				_List_fromArray(
					[
						$author$project$Main$viewTabs(model.a_),
						page,
						$author$project$Main$viewActivity(model.a),
						$author$project$Main$viewSelectedCard(model)
					]))
			]));
};
var $elm$json$Json$Decode$value = _Json_decodeValue;
var $elm$random$Random$listHelp = F4(
	function (revList, n, gen, seed) {
		listHelp:
		while (true) {
			if (n < 1) {
				return _Utils_Tuple2(revList, seed);
			} else {
				var _v0 = gen(seed);
				var value = _v0.a;
				var newSeed = _v0.b;
				var $temp$revList = A2($elm$core$List$cons, value, revList),
					$temp$n = n - 1,
					$temp$gen = gen,
					$temp$seed = newSeed;
				revList = $temp$revList;
				n = $temp$n;
				gen = $temp$gen;
				seed = $temp$seed;
				continue listHelp;
			}
		}
	});
var $elm$random$Random$Generator = $elm$core$Basics$identity;
var $elm$random$Random$list = F2(
	function (n, _v0) {
		var gen = _v0;
		return function (seed) {
			return A4($elm$random$Random$listHelp, _List_Nil, n, gen, seed);
		};
	});
var $elm$json$Json$Encode$list = F2(
	function (func, entries) {
		return _Json_wrap(
			A3(
				$elm$core$List$foldl,
				_Json_addEntry(func),
				_Json_emptyArray(0),
				entries));
	});
var $elm$core$Platform$Cmd$batch = _Platform_batch;
var $elm$core$Platform$Cmd$none = $elm$core$Platform$Cmd$batch(_List_Nil);
var $author$project$Main$Device = F2(
	function (id, name) {
		return {b: id, d: name};
	});
var $author$project$Main$GotCards = function (a) {
	return {$: 1, a: a};
};
var $elm$random$Random$map = F2(
	function (func, _v0) {
		var genA = _v0;
		return function (seed0) {
			var _v1 = genA(seed0);
			var a = _v1.a;
			var seed1 = _v1.b;
			return _Utils_Tuple2(
				func(a),
				seed1);
		};
	});
var $elm$random$Random$Seed = F2(
	function (a, b) {
		return {$: 0, a: a, b: b};
	});
var $elm$core$Bitwise$shiftRightZfBy = _Bitwise_shiftRightZfBy;
var $elm$random$Random$next = function (_v0) {
	var state0 = _v0.a;
	var incr = _v0.b;
	return A2($elm$random$Random$Seed, ((state0 * 1664525) + incr) >>> 0, incr);
};
var $elm$random$Random$initialSeed = function (x) {
	var _v0 = $elm$random$Random$next(
		A2($elm$random$Random$Seed, 0, 1013904223));
	var state1 = _v0.a;
	var incr = _v0.b;
	var state2 = (state1 + x) >>> 0;
	return $elm$random$Random$next(
		A2($elm$random$Random$Seed, state2, incr));
};
var $elm$time$Time$posixToMillis = function (_v0) {
	var millis = _v0;
	return millis;
};
var $elm$random$Random$init = A2(
	$elm$core$Task$andThen,
	function (time) {
		return $elm$core$Task$succeed(
			$elm$random$Random$initialSeed(
				$elm$time$Time$posixToMillis(time)));
	},
	$elm$time$Time$now);
var $elm$random$Random$step = F2(
	function (_v0, seed) {
		var generator = _v0;
		return generator(seed);
	});
var $elm$random$Random$onEffects = F3(
	function (router, commands, seed) {
		if (!commands.b) {
			return $elm$core$Task$succeed(seed);
		} else {
			var generator = commands.a;
			var rest = commands.b;
			var _v1 = A2($elm$random$Random$step, generator, seed);
			var value = _v1.a;
			var newSeed = _v1.b;
			return A2(
				$elm$core$Task$andThen,
				function (_v2) {
					return A3($elm$random$Random$onEffects, router, rest, newSeed);
				},
				A2($elm$core$Platform$sendToApp, router, value));
		}
	});
var $elm$random$Random$onSelfMsg = F3(
	function (_v0, _v1, seed) {
		return $elm$core$Task$succeed(seed);
	});
var $elm$random$Random$Generate = $elm$core$Basics$identity;
var $elm$random$Random$cmdMap = F2(
	function (func, _v0) {
		var generator = _v0;
		return A2($elm$random$Random$map, func, generator);
	});
_Platform_effectManagers['Random'] = _Platform_createManager($elm$random$Random$init, $elm$random$Random$onEffects, $elm$random$Random$onSelfMsg, $elm$random$Random$cmdMap);
var $elm$random$Random$command = _Platform_leaf('Random');
var $elm$random$Random$generate = F2(
	function (tagger, generator) {
		return $elm$random$Random$command(
			A2($elm$random$Random$map, tagger, generator));
	});
var $author$project$Main$cardNames = function (cards) {
	return A2(
		$elm$core$String$join,
		', ',
		A2(
			$elm$core$List$map,
			function ($) {
				return $.d;
			},
			cards));
};
var $author$project$Main$saveState = _Platform_outgoingPort('saveState', $elm$core$Basics$identity);
var $author$project$Main$encodeCard = function (card) {
	return $elm$json$Json$Encode$object(
		_List_fromArray(
			[
				_Utils_Tuple2(
				'id',
				$elm$json$Json$Encode$string(card.b)),
				_Utils_Tuple2(
				'name',
				$elm$json$Json$Encode$string(card.d)),
				_Utils_Tuple2(
				'rarity',
				$elm$json$Json$Encode$string(
					$author$project$Main$rarityToString(card.j))),
				_Utils_Tuple2(
				'stats',
				$author$project$Main$encodeStats(card.c)),
				_Utils_Tuple2(
				'artUrl',
				A2(
					$elm$core$Maybe$withDefault,
					$elm$json$Json$Encode$null,
					A2($elm$core$Maybe$map, $elm$json$Json$Encode$string, card.N)))
			]));
};
var $author$project$Main$encodePlayerStats = function (stats) {
	return $elm$json$Json$Encode$object(
		_List_fromArray(
			[
				_Utils_Tuple2(
				'packsDrawn',
				$elm$json$Json$Encode$int(stats.aH)),
				_Utils_Tuple2(
				'cardsDrawn',
				$elm$json$Json$Encode$int(stats.aG)),
				_Utils_Tuple2(
				'battlesPlayed',
				$elm$json$Json$Encode$int(stats.aO)),
				_Utils_Tuple2(
				'battlesWon',
				$elm$json$Json$Encode$int(stats.aF)),
				_Utils_Tuple2(
				'battlesLost',
				$elm$json$Json$Encode$int(stats.aJ)),
				_Utils_Tuple2(
				'battlesDrawn',
				$elm$json$Json$Encode$int(stats.aN)),
				_Utils_Tuple2(
				'tradesCompleted',
				$elm$json$Json$Encode$int(stats.aQ)),
				_Utils_Tuple2(
				'cardsTraded',
				$elm$json$Json$Encode$int(stats.aK))
			]));
};
var $author$project$Main$tradePhaseToString = function (phase) {
	switch (phase) {
		case 0:
			return 'awaiting-offer-response';
		case 1:
			return 'choosing-return-cards';
		case 2:
			return 'awaiting-trade-commit';
		case 3:
			return 'reviewing-trade';
		case 4:
			return 'awaiting-trade-receipt';
		default:
			return 'awaiting-trade-cancellation';
	}
};
var $author$project$Main$encodeTradeSession = function (session) {
	return $elm$json$Json$Encode$object(
		_List_fromArray(
			[
				_Utils_Tuple2(
				'transactionId',
				$elm$json$Json$Encode$string(session.f)),
				_Utils_Tuple2(
				'peerId',
				$elm$json$Json$Encode$string(session.l)),
				_Utils_Tuple2(
				'localCards',
				A2($elm$json$Json$Encode$list, $author$project$Main$encodeCard, session.p)),
				_Utils_Tuple2(
				'remoteCards',
				A2($elm$json$Json$Encode$list, $author$project$Main$encodeCard, session.v)),
				_Utils_Tuple2(
				'phase',
				$elm$json$Json$Encode$string(
					$author$project$Main$tradePhaseToString(session.k)))
			]));
};
var $author$project$Main$encodePendingTransfer = function (entry) {
	return $elm$json$Json$Encode$object(
		_List_fromArray(
			[
				_Utils_Tuple2(
				'transactionId',
				$elm$json$Json$Encode$string(entry.f)),
				_Utils_Tuple2(
				'peerId',
				$elm$json$Json$Encode$string(entry.l)),
				_Utils_Tuple2(
				'card',
				$author$project$Main$encodeCard(entry.x))
			]));
};
var $author$project$Main$encodeState = function (model) {
	return $elm$json$Json$Encode$object(
		_List_fromArray(
			[
				_Utils_Tuple2(
				'collection',
				A2($elm$json$Json$Encode$list, $author$project$Main$encodeCard, model.e)),
				_Utils_Tuple2(
				'stats',
				$author$project$Main$encodePlayerStats(model.c)),
				_Utils_Tuple2(
				'starterPackClaimed',
				$elm$json$Json$Encode$bool(model.B)),
				_Utils_Tuple2(
				'playerName',
				$elm$json$Json$Encode$string(model.z)),
				_Utils_Tuple2(
				'tokens',
				$elm$json$Json$Encode$int(model.J)),
				_Utils_Tuple2(
				'lastDrawTime',
				$elm$json$Json$Encode$int(model.ag)),
				_Utils_Tuple2(
				'nextCardId',
				$elm$json$Json$Encode$int(model.af)),
				_Utils_Tuple2(
				'battleSelection',
				A2($elm$json$Json$Encode$list, $elm$json$Json$Encode$string, model.o)),
				_Utils_Tuple2(
				'prizeOutbox',
				A2($elm$json$Json$Encode$list, $author$project$Main$encodePendingTransfer, model.F)),
				_Utils_Tuple2(
				'receivedPrizeTransactions',
				A2($elm$json$Json$Encode$list, $elm$json$Json$Encode$string, model.ak)),
				_Utils_Tuple2(
				'tradeOutbox',
				A2($elm$json$Json$Encode$list, $author$project$Main$encodePendingTransfer, model.G)),
				_Utils_Tuple2(
				'receivedTradeTransactions',
				A2($elm$json$Json$Encode$list, $elm$json$Json$Encode$string, model.Q)),
				_Utils_Tuple2(
				'tradeSession',
				A2(
					$elm$core$Maybe$withDefault,
					$elm$json$Json$Encode$null,
					A2($elm$core$Maybe$map, $author$project$Main$encodeTradeSession, model.h)))
			]));
};
var $author$project$Main$scanDevices = _Platform_outgoingPort(
	'scanDevices',
	function ($) {
		return $elm$json$Json$Encode$null;
	});
var $author$project$Main$BattleAborted = 10;
var $elm$random$Random$constant = function (value) {
	return function (seed) {
		return _Utils_Tuple2(value, seed);
	};
};
var $elm$core$Basics$abs = function (n) {
	return (n < 0) ? (-n) : n;
};
var $elm$core$Bitwise$xor = _Bitwise_xor;
var $elm$random$Random$peel = function (_v0) {
	var state = _v0.a;
	var word = (state ^ (state >>> ((state >>> 28) + 4))) * 277803737;
	return ((word >>> 22) ^ word) >>> 0;
};
var $elm$random$Random$float = F2(
	function (a, b) {
		return function (seed0) {
			var seed1 = $elm$random$Random$next(seed0);
			var range = $elm$core$Basics$abs(b - a);
			var n1 = $elm$random$Random$peel(seed1);
			var n0 = $elm$random$Random$peel(seed0);
			var lo = (134217727 & n1) * 1.0;
			var hi = (67108863 & n0) * 1.0;
			var val = ((hi * 134217728.0) + lo) / 9007199254740992.0;
			var scaled = (val * range) + a;
			return _Utils_Tuple2(
				scaled,
				$elm$random$Random$next(seed1));
		};
	});
var $elm$random$Random$getByWeight = F3(
	function (_v0, others, countdown) {
		getByWeight:
		while (true) {
			var weight = _v0.a;
			var value = _v0.b;
			if (!others.b) {
				return value;
			} else {
				var second = others.a;
				var otherOthers = others.b;
				if (_Utils_cmp(
					countdown,
					$elm$core$Basics$abs(weight)) < 1) {
					return value;
				} else {
					var $temp$_v0 = second,
						$temp$others = otherOthers,
						$temp$countdown = countdown - $elm$core$Basics$abs(weight);
					_v0 = $temp$_v0;
					others = $temp$others;
					countdown = $temp$countdown;
					continue getByWeight;
				}
			}
		}
	});
var $elm$random$Random$weighted = F2(
	function (first, others) {
		var normalize = function (_v0) {
			var weight = _v0.a;
			return $elm$core$Basics$abs(weight);
		};
		var total = normalize(first) + $elm$core$List$sum(
			A2($elm$core$List$map, normalize, others));
		return A2(
			$elm$random$Random$map,
			A2($elm$random$Random$getByWeight, first, others),
			A2($elm$random$Random$float, 0, total));
	});
var $author$project$Main$rarityWeight = function (rarity) {
	switch (rarity) {
		case 0:
			return 750;
		case 1:
			return 180;
		case 2:
			return 50;
		case 3:
			return 18;
		default:
			return 2;
	}
};
var $author$project$Main$cardGenerator = function (catalog) {
	if (!catalog.b) {
		return $elm$random$Random$constant(
			A2(
				$elm$core$Maybe$withDefault,
				A4(
					$author$project$Main$CardTemplate,
					'Unknown',
					0,
					A6($author$project$Main$Stats, 70, 50, 40, 50, 50, 70),
					$elm$core$Maybe$Nothing),
				$elm$core$List$head($author$project$Main$cardPool)));
	} else {
		var first = catalog.a;
		var rest = catalog.b;
		var templateWeight = function (template) {
			return $author$project$Main$rarityWeight(template.j) / A2(
				$elm$core$Basics$max,
				1,
				$elm$core$List$length(
					A2(
						$elm$core$List$filter,
						function (candidate) {
							return _Utils_eq(candidate.j, template.j);
						},
						catalog)));
		};
		return A2(
			$elm$random$Random$weighted,
			_Utils_Tuple2(
				templateWeight(first),
				first),
			A2(
				$elm$core$List$map,
				function (template) {
					return _Utils_Tuple2(
						templateWeight(template),
						template);
				},
				rest));
	}
};
var $author$project$Main$connectDevice = _Platform_outgoingPort('connectDevice', $elm$json$Json$Encode$string);
var $author$project$Main$deviceDecoder = A3(
	$elm$json$Json$Decode$map2,
	$author$project$Main$Device,
	A2($elm$json$Json$Decode$field, 'id', $elm$json$Json$Decode$string),
	A2($elm$json$Json$Decode$field, 'name', $elm$json$Json$Decode$string));
var $author$project$Main$prepareBattle = _Platform_outgoingPort('prepareBattle', $elm$core$Basics$identity);
var $author$project$Main$recordPackDraw = F2(
	function (cardCount, stats) {
		return _Utils_update(
			stats,
			{aG: stats.aG + cardCount, aH: stats.aH + 1});
	});
var $author$project$Main$BattlePreparing = 1;
var $author$project$Main$battleRuleVersion = 3;
var $author$project$Main$encodeBattleCardPacket = function (card) {
	return A2(
		$elm$json$Json$Encode$list,
		$elm$core$Basics$identity,
		_List_fromArray(
			[
				$elm$json$Json$Encode$string(card.b),
				$elm$json$Json$Encode$string(card.d),
				$elm$json$Json$Encode$int(
				$author$project$Main$rarityCode(card.j)),
				A2(
				$elm$json$Json$Encode$list,
				$elm$json$Json$Encode$int,
				_List_fromArray(
					[card.c.I, card.c.R, card.c.S, card.c.ar, card.c.as, card.c.am]))
			]));
};
var $author$project$Main$localDeckPacket = function (model) {
	return $elm$json$Json$Encode$object(
		_List_fromArray(
			[
				_Utils_Tuple2(
				't',
				$elm$json$Json$Encode$string('deck')),
				_Utils_Tuple2(
				'v',
				$elm$json$Json$Encode$int($author$project$Main$battleRuleVersion)),
				_Utils_Tuple2(
				'd',
				A2(
					$elm$json$Json$Encode$list,
					$author$project$Main$encodeBattleCardPacket,
					A2(
						$elm$core$List$sortBy,
						function ($) {
							return $.b;
						},
						$author$project$Main$battleDeck(model))))
			]));
};
var $author$project$Main$sendTradeData = _Platform_outgoingPort('sendTradeData', $elm$core$Basics$identity);
var $author$project$Main$sendTradePacket = F3(
	function (peerId, transactionId, packet) {
		return $author$project$Main$sendTradeData(
			$elm$json$Json$Encode$object(
				_List_fromArray(
					[
						_Utils_Tuple2(
						'peerId',
						$elm$json$Json$Encode$string(peerId)),
						_Utils_Tuple2(
						'id',
						$elm$json$Json$Encode$string(transactionId)),
						_Utils_Tuple2('packet', packet)
					])));
	});
var $author$project$Main$allDistinct = function (values) {
	if (!values.b) {
		return true;
	} else {
		var first = values.a;
		var rest = values.b;
		return (!A2($elm$core$List$member, first, rest)) && $author$project$Main$allDistinct(rest);
	}
};
var $author$project$Main$tradeCardsValid = function (cards) {
	return (!$elm$core$List$isEmpty(cards)) && ($author$project$Main$allDistinct(
		A2(
			$elm$core$List$map,
			function ($) {
				return $.b;
			},
			cards)) && A2(
		$elm$core$List$all,
		function (card) {
			return $elm$core$List$isEmpty(
				$author$project$Main$validateBattleCard(
					$author$project$Main$battleCardFrom(card)));
		},
		cards));
};
var $author$project$Main$tradePacketFits = function (packet) {
	var byteLength = $author$project$Main$utf8ByteLength(
		A2($elm$json$Json$Encode$encode, 0, packet));
	return byteLength <= 512;
};
var $author$project$Main$disconnectDevice = _Platform_outgoingPort('disconnectDevice', $elm$json$Json$Encode$string);
var $elm$core$Basics$clamp = F3(
	function (low, high, number) {
		return (_Utils_cmp(number, low) < 0) ? low : ((_Utils_cmp(number, high) > 0) ? high : number);
	});
var $author$project$Main$moveSelectedCard = F3(
	function (cardId, offset, selection) {
		var _v0 = $elm$core$List$head(
			A2(
				$elm$core$List$filter,
				function (_v1) {
					var id = _v1.b;
					return _Utils_eq(id, cardId);
				},
				A2($elm$core$List$indexedMap, $elm$core$Tuple$pair, selection)));
		if (_v0.$ === 1) {
			return selection;
		} else {
			var _v2 = _v0.a;
			var oldIndex = _v2.a;
			var withoutCard = A2(
				$elm$core$List$filter,
				$elm$core$Basics$neq(cardId),
				selection);
			var newIndex = A3(
				$elm$core$Basics$clamp,
				0,
				$elm$core$List$length(selection) - 1,
				oldIndex + offset);
			return _Utils_ap(
				A2($elm$core$List$take, newIndex, withoutCard),
				_Utils_ap(
					_List_fromArray(
						[cardId]),
					A2($elm$core$List$drop, newIndex, withoutCard)));
		}
	});
var $author$project$Main$playerNamePacket = function (name) {
	return $elm$json$Json$Encode$object(
		_List_fromArray(
			[
				_Utils_Tuple2(
				't',
				$elm$json$Json$Encode$string('hello')),
				_Utils_Tuple2(
				'v',
				$elm$json$Json$Encode$int($author$project$Main$battleRuleVersion)),
				_Utils_Tuple2(
				'n',
				$elm$json$Json$Encode$string(name))
			]));
};
var $author$project$Main$sendBattleData = _Platform_outgoingPort('sendBattleData', $elm$core$Basics$identity);
var $author$project$Main$sendBattlePacket = F2(
	function (peerId, packet) {
		return $author$project$Main$sendBattleData(
			$elm$json$Json$Encode$object(
				_List_fromArray(
					[
						_Utils_Tuple2(
						'peerId',
						$elm$json$Json$Encode$string(
							A2($elm$core$Maybe$withDefault, '', peerId))),
						_Utils_Tuple2('packet', packet)
					])));
	});
var $author$project$Main$startAdvertising = _Platform_outgoingPort('startAdvertising', $elm$json$Json$Encode$string);
var $author$project$Main$rarityFromCode = function (code) {
	switch (code) {
		case 1:
			return 1;
		case 2:
			return 2;
		case 3:
			return 3;
		case 4:
			return 4;
		default:
			return 0;
	}
};
var $author$project$Main$tradeStatsDecoder = A2(
	$elm$json$Json$Decode$andThen,
	function (_v0) {
		var health = _v0.a;
		var attack = _v0.b;
		var defense = _v0.c;
		return A4(
			$elm$json$Json$Decode$map3,
			A3($author$project$Main$Stats, health, attack, defense),
			$elm$json$Json$Decode$oneOf(
				_List_fromArray(
					[
						A2($elm$json$Json$Decode$field, 'x', $elm$json$Json$Decode$int),
						$elm$json$Json$Decode$succeed(
						A2($elm$core$Basics$max, 10, attack))
					])),
			$elm$json$Json$Decode$oneOf(
				_List_fromArray(
					[
						A2($elm$json$Json$Decode$field, 'y', $elm$json$Json$Decode$int),
						$elm$json$Json$Decode$succeed(
						A2($elm$core$Basics$max, 10, defense))
					])),
			$elm$json$Json$Decode$oneOf(
				_List_fromArray(
					[
						A2($elm$json$Json$Decode$field, 's', $elm$json$Json$Decode$int),
						$elm$json$Json$Decode$succeed(
						A2($elm$core$Basics$max, 10, ((attack + defense) / 2) | 0))
					])));
	},
	A4(
		$elm$json$Json$Decode$map3,
		F3(
			function (health, attack, defense) {
				return _Utils_Tuple3(health, attack, defense);
			}),
		A2($elm$json$Json$Decode$field, 'h', $elm$json$Json$Decode$int),
		A2($elm$json$Json$Decode$field, 'a', $elm$json$Json$Decode$int),
		A2($elm$json$Json$Decode$field, 'd', $elm$json$Json$Decode$int)));
var $author$project$Main$tradeCardDecoder = A6(
	$elm$json$Json$Decode$map5,
	$author$project$Main$Card,
	A2($elm$json$Json$Decode$field, 'i', $elm$json$Json$Decode$string),
	A2($elm$json$Json$Decode$field, 'n', $elm$json$Json$Decode$string),
	A2(
		$elm$json$Json$Decode$map,
		$author$project$Main$rarityFromCode,
		A2($elm$json$Json$Decode$field, 'r', $elm$json$Json$Decode$int)),
	$author$project$Main$tradeStatsDecoder,
	$elm$json$Json$Decode$oneOf(
		_List_fromArray(
			[
				A2(
				$elm$json$Json$Decode$field,
				'u',
				$elm$json$Json$Decode$nullable($elm$json$Json$Decode$string)),
				$elm$json$Json$Decode$succeed($elm$core$Maybe$Nothing)
			])));
var $author$project$Main$encodeTradeCard = function (card) {
	return $elm$json$Json$Encode$object(
		_Utils_ap(
			_List_fromArray(
				[
					_Utils_Tuple2(
					'i',
					$elm$json$Json$Encode$string(card.b)),
					_Utils_Tuple2(
					'n',
					$elm$json$Json$Encode$string(card.d)),
					_Utils_Tuple2(
					'r',
					$elm$json$Json$Encode$int(
						$author$project$Main$rarityCode(card.j))),
					_Utils_Tuple2(
					'h',
					$elm$json$Json$Encode$int(card.c.I)),
					_Utils_Tuple2(
					'a',
					$elm$json$Json$Encode$int(card.c.R)),
					_Utils_Tuple2(
					'd',
					$elm$json$Json$Encode$int(card.c.S)),
					_Utils_Tuple2(
					'x',
					$elm$json$Json$Encode$int(card.c.ar)),
					_Utils_Tuple2(
					'y',
					$elm$json$Json$Encode$int(card.c.as)),
					_Utils_Tuple2(
					's',
					$elm$json$Json$Encode$int(card.c.am))
				]),
			A2(
				$elm$core$Maybe$withDefault,
				_List_Nil,
				A2(
					$elm$core$Maybe$map,
					function (artUrl) {
						return _List_fromArray(
							[
								_Utils_Tuple2(
								'u',
								$elm$json$Json$Encode$string(artUrl))
							]);
					},
					card.N))));
};
var $author$project$Main$tradePacketForCards = F3(
	function (packetType, transactionId, cards) {
		return $elm$json$Json$Encode$object(
			_List_fromArray(
				[
					_Utils_Tuple2(
					't',
					$elm$json$Json$Encode$string(packetType)),
					_Utils_Tuple2(
					'v',
					$elm$json$Json$Encode$int($author$project$Main$battleRuleVersion)),
					_Utils_Tuple2(
					'x',
					$elm$json$Json$Encode$string(transactionId)),
					_Utils_Tuple2(
					'c',
					A2($elm$json$Json$Encode$list, $author$project$Main$encodeTradeCard, cards))
				]));
	});
var $author$project$Main$tradeOfferPacket = function (session) {
	return A3($author$project$Main$tradePacketForCards, 'tradeOffer', session.f, session.p);
};
var $author$project$Main$ConnectionUpdate = F4(
	function (deviceId, name, connected, status) {
		return {d: name, bi: status, Y: deviceId, Z: connected};
	});
var $author$project$Main$connectionDecoder = A5(
	$elm$json$Json$Decode$map4,
	$author$project$Main$ConnectionUpdate,
	A2($elm$json$Json$Decode$field, 'deviceId', $elm$json$Json$Decode$string),
	A2($elm$json$Json$Decode$field, 'name', $elm$json$Json$Decode$string),
	A2($elm$json$Json$Decode$field, 'connected', $elm$json$Json$Decode$bool),
	A2($elm$json$Json$Decode$field, 'status', $elm$json$Json$Decode$string));
var $author$project$Main$tradeCancelPacket = function (transactionId) {
	return $elm$json$Json$Encode$object(
		_List_fromArray(
			[
				_Utils_Tuple2(
				't',
				$elm$json$Json$Encode$string('tradeCancel')),
				_Utils_Tuple2(
				'v',
				$elm$json$Json$Encode$int($author$project$Main$battleRuleVersion)),
				_Utils_Tuple2(
				'x',
				$elm$json$Json$Encode$string(transactionId))
			]));
};
var $author$project$Main$tradeCommitPacket = function (session) {
	return $elm$json$Json$Encode$object(
		_List_fromArray(
			[
				_Utils_Tuple2(
				't',
				$elm$json$Json$Encode$string('tradeCommit')),
				_Utils_Tuple2(
				'v',
				$elm$json$Json$Encode$int($author$project$Main$battleRuleVersion)),
				_Utils_Tuple2(
				'x',
				$elm$json$Json$Encode$string(session.f)),
				_Utils_Tuple2(
				'a',
				A2(
					$elm$json$Json$Encode$list,
					$elm$json$Json$Encode$string,
					A2(
						$elm$core$List$map,
						function ($) {
							return $.b;
						},
						session.p))),
				_Utils_Tuple2(
				'b',
				A2(
					$elm$json$Json$Encode$list,
					$elm$json$Json$Encode$string,
					A2(
						$elm$core$List$map,
						function ($) {
							return $.b;
						},
						session.v)))
			]));
};
var $author$project$Main$abortBattle = F2(
	function (message, model) {
		return _Utils_Tuple2(
			_Utils_update(
				model,
				{
					a: A2($elm$core$List$cons, message, model.a),
					n: message,
					g: 10
				}),
			$elm$core$Platform$Cmd$none);
	});
var $author$project$Main$resolveBattle = _Platform_outgoingPort('resolveBattle', $elm$core$Basics$identity);
var $author$project$Main$encodeBattleCardForResolver = function (card) {
	return $elm$json$Json$Encode$object(
		_List_fromArray(
			[
				_Utils_Tuple2(
				'id',
				$elm$json$Json$Encode$string(card.b)),
				_Utils_Tuple2(
				'name',
				$elm$json$Json$Encode$string(card.d)),
				_Utils_Tuple2(
				'rarity',
				$elm$json$Json$Encode$string(
					$author$project$Main$rarityToString(card.j))),
				_Utils_Tuple2(
				'stats',
				$author$project$Main$encodeStats(card.c))
			]));
};
var $author$project$Main$maybeResolveBattle = function (model) {
	var _v0 = _Utils_Tuple2(model.P, model.au);
	if ((!_v0.a.$) && (!_v0.b.$)) {
		var localSeed = _v0.a.a;
		var remoteSeed = _v0.b.a;
		if (model.a1) {
			return _Utils_Tuple2(model, $elm$core$Platform$Cmd$none);
		} else {
			var remoteCards = A2(
				$elm$core$List$filterMap,
				function (cardId) {
					return $elm$core$List$head(
						A2(
							$elm$core$List$filter,
							function (card) {
								return _Utils_eq(card.b, cardId);
							},
							model.D));
				},
				model.aS);
			var localCards = $author$project$Main$battleDeck(model);
			var localIsA = function () {
				if (!_Utils_eq(localSeed, remoteSeed)) {
					return _Utils_cmp(localSeed, remoteSeed) < 0;
				} else {
					var _v2 = _Utils_Tuple2(model.at, model.a0);
					if ((!_v2.a.$) && (!_v2.b.$)) {
						var localNonce = _v2.a.a;
						var remoteNonce = _v2.b.a;
						return (!_Utils_eq(localNonce, remoteNonce)) ? (_Utils_cmp(localNonce, remoteNonce) < 0) : (_Utils_cmp(
							A2($elm$core$Maybe$withDefault, '', model.aR),
							A2($elm$core$Maybe$withDefault, '', model.ai)) < 0);
					} else {
						return false;
					}
				}
			}();
			var _v1 = localIsA ? _Utils_Tuple2(localCards, remoteCards) : _Utils_Tuple2(remoteCards, localCards);
			var deckA = _v1.a;
			var deckB = _v1.b;
			var updated = _Utils_update(
				model,
				{g: 4, t: localIsA, a1: true});
			return (($elm$core$List$length(deckA) !== 6) || ($elm$core$List$length(deckB) !== 6)) ? A2($author$project$Main$abortBattle, 'A revealed card order did not match the shared decks.', model) : _Utils_Tuple2(
				updated,
				$author$project$Main$resolveBattle(
					$elm$json$Json$Encode$object(
						_List_fromArray(
							[
								_Utils_Tuple2(
								'seedA',
								$elm$json$Json$Encode$string(
									localIsA ? localSeed : remoteSeed)),
								_Utils_Tuple2(
								'seedB',
								$elm$json$Json$Encode$string(
									localIsA ? remoteSeed : localSeed)),
								_Utils_Tuple2(
								'deckA',
								A2($elm$json$Json$Encode$list, $author$project$Main$encodeBattleCardForResolver, deckA)),
								_Utils_Tuple2(
								'deckB',
								A2($elm$json$Json$Encode$list, $author$project$Main$encodeBattleCardForResolver, deckB))
							]))));
		}
	} else {
		return _Utils_Tuple2(model, $elm$core$Platform$Cmd$none);
	}
};
var $author$project$Main$resetBattleSession = function (model) {
	var preserveOpponentHandshake = _Utils_eq(model.P, $elm$core$Maybe$Nothing) && ((!model.g) || (model.g === 2));
	return _Utils_update(
		model,
		{
			n: '',
			g: 0,
			aI: $elm$core$Maybe$Nothing,
			aM: $elm$core$Maybe$Nothing,
			t: false,
			ah: false,
			a$: _List_Nil,
			P: $elm$core$Maybe$Nothing,
			at: $elm$core$Maybe$Nothing,
			au: $elm$core$Maybe$Nothing,
			aR: $elm$core$Maybe$Nothing,
			a0: $elm$core$Maybe$Nothing,
			aS: _List_Nil,
			D: preserveOpponentHandshake ? model.D : _List_Nil,
			ai: preserveOpponentHandshake ? model.ai : $elm$core$Maybe$Nothing,
			ax: preserveOpponentHandshake ? model.ax : $elm$core$Maybe$Nothing,
			a1: false,
			ay: $elm$core$Maybe$Nothing,
			aT: false,
			a2: $elm$core$Maybe$Nothing,
			az: false
		});
};
var $author$project$Main$tradeCounterPacket = function (session) {
	return A3($author$project$Main$tradePacketForCards, 'tradeCounter', session.f, session.p);
};
var $author$project$Main$tradeResultDecoder = A4(
	$elm$json$Json$Decode$map3,
	F3(
		function (cardId, success, status) {
			return _Utils_Tuple3(cardId, success, status);
		}),
	A2($elm$json$Json$Decode$field, 'id', $elm$json$Json$Decode$string),
	A2($elm$json$Json$Decode$field, 'success', $elm$json$Json$Decode$bool),
	A2($elm$json$Json$Decode$field, 'status', $elm$json$Json$Decode$string));
var $author$project$Main$tradeTransactionId = function (model) {
	return 'exchange-' + ($elm$core$String$fromInt(model._) + ('-' + $elm$core$String$fromInt(
		$elm$core$List$length(model.a))));
};
var $author$project$Main$BattleLost = 8;
var $author$project$Main$BattleDrawn = 9;
var $author$project$Main$recordBattleResult = F3(
	function (isDraw, localWon, stats) {
		return _Utils_update(
			stats,
			{
				aF: stats.aF + (((!isDraw) && localWon) ? 1 : 0),
				aJ: stats.aJ + (((!isDraw) && (!localWon)) ? 1 : 0),
				aN: stats.aN + (isDraw ? 1 : 0),
				aO: stats.aO + 1
			});
	});
var $author$project$Main$prizeCardPacket = function (card) {
	return $elm$json$Json$Encode$object(
		_List_fromArray(
			[
				_Utils_Tuple2(
				'id',
				$elm$json$Json$Encode$string(card.b)),
				_Utils_Tuple2(
				'name',
				$elm$json$Json$Encode$string(card.d)),
				_Utils_Tuple2(
				'rarity',
				$elm$json$Json$Encode$string(
					$author$project$Main$rarityToString(card.j))),
				_Utils_Tuple2(
				'stats',
				$author$project$Main$encodeStats(card.c)),
				_Utils_Tuple2(
				'artUrl',
				A2(
					$elm$core$Maybe$withDefault,
					$elm$json$Json$Encode$null,
					A2($elm$core$Maybe$map, $elm$json$Json$Encode$string, card.N)))
			]));
};
var $author$project$Main$prizeTransferPacket = function (entry) {
	return $elm$json$Json$Encode$object(
		_List_fromArray(
			[
				_Utils_Tuple2(
				't',
				$elm$json$Json$Encode$string('prize')),
				_Utils_Tuple2(
				'v',
				$elm$json$Json$Encode$int($author$project$Main$battleRuleVersion)),
				_Utils_Tuple2(
				'x',
				$elm$json$Json$Encode$string(entry.f)),
				_Utils_Tuple2(
				'c',
				$author$project$Main$prizeCardPacket(entry.x))
			]));
};
var $author$project$Main$BattleWaitingForPrize = 6;
var $elm$core$List$sort = function (xs) {
	return A2($elm$core$List$sortBy, $elm$core$Basics$identity, xs);
};
var $author$project$Main$expectedBattleTransactionId = function (model) {
	var _v0 = _Utils_Tuple3(model.P, model.au, model.ay);
	if (((!_v0.a.$) && (!_v0.b.$)) && (!_v0.c.$)) {
		var localSeed = _v0.a.a;
		var remoteSeed = _v0.b.a;
		var resultHash = _v0.c.a;
		var seeds = $elm$core$List$sort(
			_List_fromArray(
				[localSeed, remoteSeed]));
		if ((seeds.b && seeds.b.b) && (!seeds.b.b.b)) {
			var first = seeds.a;
			var _v2 = seeds.b;
			var second = _v2.a;
			return $elm$core$Maybe$Just('battle-' + (first + ('-' + (second + ('-' + resultHash)))));
		} else {
			return $elm$core$Maybe$Nothing;
		}
	} else {
		return $elm$core$Maybe$Nothing;
	}
};
var $author$project$Main$maybeFinalizeBattle = F2(
	function (model, extraCmd) {
		var _v0 = _Utils_Tuple3(model.aM, model.ay, model.a2);
		if (((!_v0.a.$) && (!_v0.b.$)) && (!_v0.c.$)) {
			var result = _v0.a.a;
			var localHash = _v0.b.a;
			var remoteHash = _v0.c.a;
			if (!_Utils_eq(localHash, remoteHash)) {
				return A2($author$project$Main$abortBattle, 'Battle result hashes did not match. No prize was transferred.', model);
			} else {
				if (model.ah) {
					return _Utils_Tuple2(model, extraCmd);
				} else {
					if (result.K === 'draw') {
						var updated = _Utils_update(
							model,
							{
								a: A2($elm$core$List$cons, 'The battle ended in a draw. No card changed hands.', model.a),
								c: A3($author$project$Main$recordBattleResult, true, false, model.c),
								g: 9,
								ah: true
							});
						return _Utils_Tuple2(
							updated,
							$elm$core$Platform$Cmd$batch(
								_List_fromArray(
									[
										extraCmd,
										$author$project$Main$saveState(
										$author$project$Main$encodeState(updated))
									])));
					} else {
						var localWon = ((result.K === 'A') && model.t) || ((result.K === 'B') && (!model.t));
						var updated = _Utils_update(
							model,
							{
								c: A3($author$project$Main$recordBattleResult, false, localWon, model.c),
								ah: true
							});
						if (localWon) {
							var winnerModel = _Utils_update(
								updated,
								{
									a: A2($elm$core$List$cons, 'Both devices verified the result. Waiting for the prize card.', model.a),
									g: 6
								});
							return _Utils_Tuple2(
								winnerModel,
								$elm$core$Platform$Cmd$batch(
									_List_fromArray(
										[
											extraCmd,
											$author$project$Main$saveState(
											$author$project$Main$encodeState(winnerModel))
										])));
						} else {
							var _v1 = _Utils_Tuple2(
								$elm$core$List$head(
									A2(
										$elm$core$List$drop,
										result.bU,
										$author$project$Main$battleDeck(model))),
								model.H);
							if ((!_v1.a.$) && (!_v1.b.$)) {
								var prize = _v1.a.a;
								var peerId = _v1.b.a;
								var transactionId = A2(
									$elm$core$Maybe$withDefault,
									'',
									$author$project$Main$expectedBattleTransactionId(model));
								var outboxEntry = A3(
									$author$project$Main$PendingCardTransfer,
									transactionId,
									peerId,
									A2(
										$elm$core$Maybe$withDefault,
										{b: prize.b, d: prize.d, c: prize.c, N: $elm$core$Maybe$Nothing, j: prize.j},
										$elm$core$List$head(
											A2(
												$elm$core$List$filter,
												function (card) {
													return _Utils_eq(card.b, prize.b);
												},
												model.e))));
								var updatedLoss = _Utils_update(
									updated,
									{
										a: A2($elm$core$List$cons, 'Battle lost. ' + (prize.d + ' is queued for delivery.'), model.a),
										C: A2(
											$elm$core$List$filter,
											function (card) {
												return !_Utils_eq(card.b, prize.b);
											},
											model.C),
										e: A2(
											$elm$core$List$filter,
											function (card) {
												return !_Utils_eq(card.b, prize.b);
											},
											model.e),
										g: 8,
										aI: $elm$core$Maybe$Just(prize),
										F: A2($elm$core$List$cons, outboxEntry, model.F),
										o: A2(
											$elm$core$List$filter,
											$elm$core$Basics$neq(prize.b),
											model.o)
									});
								var sendPrize = function () {
									var _v2 = model.i;
									if (!_v2.$) {
										var device = _v2.a;
										return _Utils_eq(device.b, peerId) ? A2(
											$author$project$Main$sendBattlePacket,
											$elm$core$Maybe$Just(peerId),
											$author$project$Main$prizeTransferPacket(outboxEntry)) : $elm$core$Platform$Cmd$none;
									} else {
										return $elm$core$Platform$Cmd$none;
									}
								}();
								return _Utils_Tuple2(
									updatedLoss,
									$elm$core$Platform$Cmd$batch(
										_List_fromArray(
											[
												extraCmd,
												$author$project$Main$saveState(
												$author$project$Main$encodeState(updatedLoss)),
												sendPrize
											])));
							} else {
								return A2($author$project$Main$abortBattle, 'The losing card or opponent identity was unavailable; no prize was removed.', model);
							}
						}
					}
				}
			}
		} else {
			return _Utils_Tuple2(model, extraCmd);
		}
	});
var $author$project$Main$BattleWon = 7;
var $author$project$Main$prizeAckPacket = function (transactionId) {
	return $elm$json$Json$Encode$object(
		_List_fromArray(
			[
				_Utils_Tuple2(
				't',
				$elm$json$Json$Encode$string('prizeAck')),
				_Utils_Tuple2(
				'v',
				$elm$json$Json$Encode$int($author$project$Main$battleRuleVersion)),
				_Utils_Tuple2(
				'x',
				$elm$json$Json$Encode$string(transactionId))
			]));
};
var $author$project$Main$transferCardDecoder = A6(
	$elm$json$Json$Decode$map5,
	$author$project$Main$Card,
	A2($elm$json$Json$Decode$field, 'id', $elm$json$Json$Decode$string),
	A2($elm$json$Json$Decode$field, 'name', $elm$json$Json$Decode$string),
	A2($elm$json$Json$Decode$field, 'rarity', $author$project$Main$rarityDecoder),
	A2($elm$json$Json$Decode$field, 'stats', $author$project$Main$statsDecoder),
	$elm$json$Json$Decode$oneOf(
		_List_fromArray(
			[
				A2(
				$elm$json$Json$Decode$field,
				'artUrl',
				$elm$json$Json$Decode$nullable($elm$json$Json$Decode$string)),
				$elm$json$Json$Decode$succeed($elm$core$Maybe$Nothing)
			])));
var $author$project$Main$prizePacketDecoder = A4(
	$elm$json$Json$Decode$map3,
	F3(
		function (version, transactionId, card) {
			return _Utils_Tuple3(version, transactionId, card);
		}),
	A2($elm$json$Json$Decode$field, 'v', $elm$json$Json$Decode$int),
	A2($elm$json$Json$Decode$field, 'x', $elm$json$Json$Decode$string),
	A2($elm$json$Json$Decode$field, 'c', $author$project$Main$transferCardDecoder));
var $author$project$Main$receivePrize = F2(
	function (value, model) {
		var _v0 = A2($elm$json$Json$Decode$decodeValue, $author$project$Main$prizePacketDecoder, value);
		if (!_v0.$) {
			var _v1 = _v0.a;
			var version = _v1.a;
			var transactionId = _v1.b;
			var card = _v1.c;
			if (A2($elm$core$List$member, transactionId, model.ak)) {
				return _Utils_Tuple2(
					model,
					A2(
						$author$project$Main$sendBattlePacket,
						A2(
							$elm$core$Maybe$map,
							function ($) {
								return $.b;
							},
							model.i),
						$author$project$Main$prizeAckPacket(transactionId)));
			} else {
				var _v2 = $author$project$Main$expectedBattleTransactionId(model);
				if (!_v2.$) {
					var expected = _v2.a;
					var senderId = A2(
						$elm$core$Maybe$withDefault,
						'',
						A2(
							$elm$core$Maybe$map,
							function ($) {
								return $.b;
							},
							model.i));
					if ((!_Utils_eq(version, $author$project$Main$battleRuleVersion)) || ((!_Utils_eq(transactionId, expected)) || (model.g !== 6))) {
						return _Utils_Tuple2(
							_Utils_update(
								model,
								{
									a: A2($elm$core$List$cons, 'An unexpected battle prize was ignored.', model.a)
								}),
							$elm$core$Platform$Cmd$none);
					} else {
						if (!$elm$core$List$isEmpty(
							$author$project$Main$validateBattleCard(
								$author$project$Main$battleCardFrom(card)))) {
							return _Utils_Tuple2(
								_Utils_update(
									model,
									{n: 'The battle prize has invalid stats and was rejected.'}),
								$elm$core$Platform$Cmd$none);
						} else {
							if ((senderId === '') || (!_Utils_eq(
								$elm$core$Maybe$Just(senderId),
								model.H))) {
								return _Utils_Tuple2(
									_Utils_update(
										model,
										{n: 'The prize arrived from an unexpected player.'}),
									$elm$core$Platform$Cmd$none);
							} else {
								var receivedCard = A2(
									$elm$core$List$any,
									function (owned) {
										return _Utils_eq(owned.b, card.b);
									},
									model.e) ? _Utils_update(
									card,
									{b: 'prize-' + transactionId}) : card;
								var updated = _Utils_update(
									model,
									{
										a: A2($elm$core$List$cons, 'Won ' + (receivedCard.d + ' as the battle prize.'), model.a),
										e: A2($elm$core$List$cons, receivedCard, model.e),
										n: '',
										g: 7,
										aI: $elm$core$Maybe$Just(
											$author$project$Main$battleCardFrom(receivedCard)),
										ak: A2($elm$core$List$cons, transactionId, model.ak)
									});
								return _Utils_Tuple2(
									updated,
									$elm$core$Platform$Cmd$batch(
										_List_fromArray(
											[
												$author$project$Main$saveState(
												$author$project$Main$encodeState(updated)),
												A2(
												$author$project$Main$sendBattlePacket,
												$elm$core$Maybe$Just(senderId),
												$author$project$Main$prizeAckPacket(transactionId))
											])));
							}
						}
					}
				} else {
					return _Utils_Tuple2(
						_Utils_update(
							model,
							{
								a: A2($elm$core$List$cons, 'A battle prize arrived without a matching completed battle.', model.a)
							}),
						$elm$core$Platform$Cmd$none);
				}
			}
		} else {
			return _Utils_Tuple2(
				_Utils_update(
					model,
					{
						a: A2($elm$core$List$cons, 'An invalid battle prize was ignored.', model.a)
					}),
				$elm$core$Platform$Cmd$none);
		}
	});
var $author$project$Main$recordTrade = F2(
	function (cardsExchanged, stats) {
		return _Utils_update(
			stats,
			{aK: stats.aK + cardsExchanged, aQ: stats.aQ + 1});
	});
var $author$project$Main$tradeAckPacket = function (transactionId) {
	return $elm$json$Json$Encode$object(
		_List_fromArray(
			[
				_Utils_Tuple2(
				't',
				$elm$json$Json$Encode$string('tradeAck')),
				_Utils_Tuple2(
				'v',
				$elm$json$Json$Encode$int($author$project$Main$battleRuleVersion)),
				_Utils_Tuple2(
				'x',
				$elm$json$Json$Encode$string(transactionId))
			]));
};
var $author$project$Main$receiveTrade = F2(
	function (value, model) {
		var _v0 = A2($elm$json$Json$Decode$decodeValue, $author$project$Main$prizePacketDecoder, value);
		if (!_v0.$) {
			var _v1 = _v0.a;
			var version = _v1.a;
			var transactionId = _v1.b;
			var card = _v1.c;
			if (!_Utils_eq(version, $author$project$Main$battleRuleVersion)) {
				return _Utils_Tuple2(
					_Utils_update(
						model,
						{
							a: A2($elm$core$List$cons, 'A card trade used an unsupported protocol version.', model.a)
						}),
					$elm$core$Platform$Cmd$none);
			} else {
				if (A2($elm$core$List$member, transactionId, model.Q)) {
					return _Utils_Tuple2(
						model,
						A2(
							$author$project$Main$sendBattlePacket,
							A2(
								$elm$core$Maybe$map,
								function ($) {
									return $.b;
								},
								model.i),
							$author$project$Main$tradeAckPacket(transactionId)));
				} else {
					if (_Utils_eq(model.i, $elm$core$Maybe$Nothing)) {
						return _Utils_Tuple2(
							_Utils_update(
								model,
								{
									a: A2($elm$core$List$cons, 'A card transfer arrived without an active player connection.', model.a)
								}),
							$elm$core$Platform$Cmd$none);
					} else {
						if (!$elm$core$List$isEmpty(
							$author$project$Main$validateBattleCard(
								$author$project$Main$battleCardFrom(card)))) {
							return _Utils_Tuple2(
								_Utils_update(
									model,
									{
										a: A2($elm$core$List$cons, 'A card transfer with invalid battle stats was rejected.', model.a)
									}),
								$elm$core$Platform$Cmd$none);
						} else {
							var receivedCard = A2(
								$elm$core$List$any,
								function (owned) {
									return _Utils_eq(owned.b, card.b);
								},
								model.e) ? _Utils_update(
								card,
								{b: 'trade-' + transactionId}) : card;
							var updated = _Utils_update(
								model,
								{
									a: A2($elm$core$List$cons, 'Received ' + (receivedCard.d + ' by trade.'), model.a),
									c: A2($author$project$Main$recordTrade, 1, model.c),
									e: A2($elm$core$List$cons, receivedCard, model.e),
									Q: A2($elm$core$List$cons, transactionId, model.Q)
								});
							return _Utils_Tuple2(
								updated,
								$elm$core$Platform$Cmd$batch(
									_List_fromArray(
										[
											$author$project$Main$saveState(
											$author$project$Main$encodeState(updated)),
											A2(
											$author$project$Main$sendBattlePacket,
											A2(
												$elm$core$Maybe$map,
												function ($) {
													return $.b;
												},
												model.i),
											$author$project$Main$tradeAckPacket(transactionId))
										])));
						}
					}
				}
			}
		} else {
			return _Utils_Tuple2(
				_Utils_update(
					model,
					{
						a: A2($elm$core$List$cons, 'An invalid card trade was ignored.', model.a)
					}),
				$elm$core$Platform$Cmd$none);
		}
	});
var $author$project$Main$applyTradeCards = F4(
	function (transactionId, model, localCards, remoteCards) {
		var importTradeCards = F3(
			function (id, existing, cards) {
				var uniqueTradeCardId = F2(
					function (candidate, occupied) {
						uniqueTradeCardId:
						while (true) {
							if (A2(
								$elm$core$List$any,
								function (owned) {
									return _Utils_eq(owned.b, candidate);
								},
								occupied)) {
								var $temp$candidate = candidate + '-copy',
									$temp$occupied = occupied;
								candidate = $temp$candidate;
								occupied = $temp$occupied;
								continue uniqueTradeCardId;
							} else {
								return candidate;
							}
						}
					});
				var addCards = F2(
					function (remainingCards, accumulated) {
						addCards:
						while (true) {
							if (!remainingCards.b) {
								return accumulated;
							} else {
								var card = remainingCards.a;
								var rest = remainingCards.b;
								var occupied = _Utils_ap(existing, accumulated);
								var cardId = A2(
									$elm$core$List$any,
									function (owned) {
										return _Utils_eq(owned.b, card.b);
									},
									occupied) ? A2(uniqueTradeCardId, 'exchange-' + (id + ('-' + card.b)), occupied) : card.b;
								var $temp$remainingCards = rest,
									$temp$accumulated = _Utils_ap(
									accumulated,
									_List_fromArray(
										[
											_Utils_update(
											card,
											{b: cardId})
										]));
								remainingCards = $temp$remainingCards;
								accumulated = $temp$accumulated;
								continue addCards;
							}
						}
					});
				return A2(addCards, cards, _List_Nil);
			});
		var localIds = A2(
			$elm$core$List$map,
			function ($) {
				return $.b;
			},
			localCards);
		var remaining = A2(
			$elm$core$List$filter,
			function (card) {
				return !A2($elm$core$List$member, card.b, localIds);
			},
			model.e);
		var imported = A3(importTradeCards, transactionId, remaining, remoteCards);
		return _Utils_update(
			model,
			{
				c: A2(
					$author$project$Main$recordTrade,
					$elm$core$List$length(localCards) + $elm$core$List$length(remoteCards),
					model.c),
				C: _Utils_ap(
					imported,
					A2(
						$elm$core$List$filter,
						function (card) {
							return !A2($elm$core$List$member, card.b, localIds);
						},
						model.C)),
				e: _Utils_ap(imported, remaining),
				w: A2(
					$elm$core$Maybe$withDefault,
					false,
					A2(
						$elm$core$Maybe$map,
						function (cardId) {
							return A2($elm$core$List$member, cardId, localIds);
						},
						model.w)) ? $elm$core$Maybe$Nothing : model.w,
				o: A2(
					$elm$core$List$filter,
					function (cardId) {
						return !A2($elm$core$List$member, cardId, localIds);
					},
					model.o)
			});
	});
var $author$project$Main$battleTransactionPacketDecoder = A3(
	$elm$json$Json$Decode$map2,
	$elm$core$Tuple$pair,
	A2($elm$json$Json$Decode$field, 'v', $elm$json$Json$Decode$int),
	A2($elm$json$Json$Decode$field, 'x', $elm$json$Json$Decode$string));
var $author$project$Main$receiveTradeAck = F2(
	function (value, model) {
		var _v0 = A2($elm$json$Json$Decode$decodeValue, $author$project$Main$battleTransactionPacketDecoder, value);
		if (!_v0.$) {
			var _v1 = _v0.a;
			var version = _v1.a;
			var transactionId = _v1.b;
			var _v2 = $elm$core$List$head(
				A2(
					$elm$core$List$filter,
					function (entry) {
						return _Utils_eq(entry.f, transactionId);
					},
					model.G));
			if (!_v2.$) {
				var entry = _v2.a;
				if ((!_Utils_eq(version, $author$project$Main$battleRuleVersion)) || (!_Utils_eq(
					A2(
						$elm$core$Maybe$map,
						function ($) {
							return $.b;
						},
						model.i),
					$elm$core$Maybe$Just(entry.l)))) {
					return _Utils_Tuple2(model, $elm$core$Platform$Cmd$none);
				} else {
					var updated = _Utils_update(
						model,
						{
							a: A2($elm$core$List$cons, 'Trade confirmed: ' + (entry.x.d + ' was delivered.'), model.a),
							c: A2($author$project$Main$recordTrade, 1, model.c),
							C: A2(
								$elm$core$List$filter,
								function (card) {
									return !_Utils_eq(card.b, entry.x.b);
								},
								model.C),
							e: A2(
								$elm$core$List$filter,
								function (card) {
									return !_Utils_eq(card.b, entry.x.b);
								},
								model.e),
							G: A2(
								$elm$core$List$filter,
								function (pending) {
									return !_Utils_eq(pending.f, transactionId);
								},
								model.G),
							A: _Utils_eq(
								model.A,
								$elm$core$Maybe$Just(entry.x.b)) ? $elm$core$Maybe$Nothing : model.A,
							w: _Utils_eq(
								model.w,
								$elm$core$Maybe$Just(entry.x.b)) ? $elm$core$Maybe$Nothing : model.w,
							o: A2(
								$elm$core$List$filter,
								$elm$core$Basics$neq(entry.x.b),
								model.o)
						});
					return _Utils_Tuple2(
						updated,
						$author$project$Main$saveState(
							$author$project$Main$encodeState(updated)));
				}
			} else {
				var _v3 = model.h;
				if (!_v3.$) {
					var session = _v3.a;
					if ((!_Utils_eq(version, $author$project$Main$battleRuleVersion)) || ((!_Utils_eq(transactionId, session.f)) || ((session.k !== 4) || (!_Utils_eq(
						A2(
							$elm$core$Maybe$map,
							function ($) {
								return $.b;
							},
							model.i),
						$elm$core$Maybe$Just(session.l)))))) {
						return _Utils_Tuple2(model, $elm$core$Platform$Cmd$none);
					} else {
						if ((!A2($author$project$Main$tradeCardsAvailable, model, session.p)) || (!$author$project$Main$tradeCardsValid(session.v))) {
							return _Utils_Tuple2(
								_Utils_update(
									model,
									{
										a: A2($elm$core$List$cons, 'The agreed cards are no longer available; reconnect and resolve this exchange.', model.a)
									}),
								$elm$core$Platform$Cmd$none);
						} else {
							var swapped = A4($author$project$Main$applyTradeCards, transactionId, model, session.p, session.v);
							var updated = _Utils_update(
								swapped,
								{
									a: A2(
										$elm$core$List$cons,
										'Trade complete: gave ' + ($author$project$Main$cardNames(session.p) + (' and received ' + ($author$project$Main$cardNames(session.v) + '.'))),
										model.a),
									h: $elm$core$Maybe$Nothing,
									m: _List_Nil
								});
							return _Utils_Tuple2(
								updated,
								$author$project$Main$saveState(
									$author$project$Main$encodeState(updated)));
						}
					}
				} else {
					return _Utils_Tuple2(model, $elm$core$Platform$Cmd$none);
				}
			}
		} else {
			return _Utils_Tuple2(model, $elm$core$Platform$Cmd$none);
		}
	});
var $author$project$Main$receiveTradeCard = F2(
	function (value, model) {
		var _v0 = A2($elm$json$Json$Decode$decodeValue, $author$project$Main$tradeCardDecoder, value);
		if (!_v0.$) {
			var card = _v0.a;
			if (A2(
				$elm$core$List$any,
				function (owned) {
					return _Utils_eq(owned.b, card.b);
				},
				model.e)) {
				return _Utils_Tuple2(
					_Utils_update(
						model,
						{
							a: A2($elm$core$List$cons, 'Duplicate card transfer ignored: ' + card.d, model.a)
						}),
					$elm$core$Platform$Cmd$none);
			} else {
				var updated = _Utils_update(
					model,
					{
						a: A2($elm$core$List$cons, 'Received ' + card.d, model.a),
						c: A2($author$project$Main$recordTrade, 1, model.c),
						e: A2($elm$core$List$cons, card, model.e)
					});
				return _Utils_Tuple2(
					updated,
					$author$project$Main$saveState(
						$author$project$Main$encodeState(updated)));
			}
		} else {
			return _Utils_Tuple2(
				_Utils_update(
					model,
					{
						a: A2($elm$core$List$cons, 'A nearby device sent an unreadable card; it was ignored.', model.a)
					}),
				$elm$core$Platform$Cmd$none);
		}
	});
var $author$project$Main$receivePlayerName = F2(
	function (value, model) {
		var _v0 = A2(
			$elm$json$Json$Decode$decodeValue,
			A3(
				$elm$json$Json$Decode$map2,
				$elm$core$Tuple$pair,
				A2($elm$json$Json$Decode$field, 'v', $elm$json$Json$Decode$int),
				A2($elm$json$Json$Decode$field, 'n', $elm$json$Json$Decode$string)),
			value);
		if (!_v0.$) {
			var _v1 = _v0.a;
			var version = _v1.a;
			var name = _v1.b;
			if ((!_Utils_eq(version, $author$project$Main$battleRuleVersion)) || ($elm$core$String$isEmpty(
				$elm$core$String$trim(name)) || (_Utils_cmp(
				$author$project$Main$utf8ByteLength(name),
				$author$project$Main$maxAdvertisingNameBytes) > 0))) {
				return _Utils_Tuple2(model, $elm$core$Platform$Cmd$none);
			} else {
				var _v2 = model.i;
				if (!_v2.$) {
					var peer = _v2.a;
					var updatedPeer = _Utils_update(
						peer,
						{d: name});
					return _Utils_Tuple2(
						_Utils_update(
							model,
							{
								i: $elm$core$Maybe$Just(updatedPeer),
								aa: A2(
									$elm$core$List$map,
									function (device) {
										return _Utils_eq(device.b, peer.b) ? _Utils_update(
											device,
											{d: name}) : device;
									},
									model.aa)
							}),
						$elm$core$Platform$Cmd$none);
				} else {
					return _Utils_Tuple2(model, $elm$core$Platform$Cmd$none);
				}
			}
		} else {
			return _Utils_Tuple2(model, $elm$core$Platform$Cmd$none);
		}
	});
var $author$project$Main$tradeCardListPacketDecoder = A4(
	$elm$json$Json$Decode$map3,
	F3(
		function (version, transactionId, cards) {
			return _Utils_Tuple3(version, transactionId, cards);
		}),
	A2($elm$json$Json$Decode$field, 'v', $elm$json$Json$Decode$int),
	A2($elm$json$Json$Decode$field, 'x', $elm$json$Json$Decode$string),
	A2(
		$elm$json$Json$Decode$field,
		'c',
		$elm$json$Json$Decode$list($author$project$Main$tradeCardDecoder)));
var $author$project$Main$receiveTradeOffer = F2(
	function (value, model) {
		var _v0 = A2($elm$json$Json$Decode$decodeValue, $author$project$Main$tradeCardListPacketDecoder, value);
		if (!_v0.$) {
			var _v1 = _v0.a;
			var version = _v1.a;
			var transactionId = _v1.b;
			var offeredCards = _v1.c;
			var _v2 = model.i;
			if (_v2.$ === 1) {
				return _Utils_Tuple2(
					_Utils_update(
						model,
						{
							a: A2($elm$core$List$cons, 'A card exchange offer arrived without an active player connection.', model.a)
						}),
					$elm$core$Platform$Cmd$none);
			} else {
				var peer = _v2.a;
				var _v3 = model.h;
				if (!_v3.$) {
					var session = _v3.a;
					return (_Utils_eq(session.f, transactionId) && _Utils_eq(session.l, peer.b)) ? _Utils_Tuple2(model, $elm$core$Platform$Cmd$none) : _Utils_Tuple2(
						_Utils_update(
							model,
							{
								a: A2($elm$core$List$cons, 'Another card exchange is already in progress; the new offer was ignored.', model.a)
							}),
						$elm$core$Platform$Cmd$none);
				} else {
					if (!_Utils_eq(version, $author$project$Main$battleRuleVersion)) {
						return _Utils_Tuple2(
							_Utils_update(
								model,
								{
									a: A2($elm$core$List$cons, 'The player uses an unsupported card exchange version.', model.a)
								}),
							$elm$core$Platform$Cmd$none);
					} else {
						if (!$author$project$Main$tradeCardsValid(offeredCards)) {
							return _Utils_Tuple2(
								_Utils_update(
									model,
									{
										a: A2($elm$core$List$cons, 'A card exchange offer had invalid or repeated cards and was rejected.', model.a)
									}),
								$elm$core$Platform$Cmd$none);
						} else {
							var session = {k: 1, l: peer.b, p: _List_Nil, v: offeredCards, f: transactionId};
							var updated = _Utils_update(
								model,
								{
									a: A2(
										$elm$core$List$cons,
										'Trade offer received: ' + ($author$project$Main$cardNames(offeredCards) + '. Choose cards to exchange.'),
										model.a),
									h: $elm$core$Maybe$Just(session),
									m: _List_Nil
								});
							return _Utils_Tuple2(
								updated,
								$author$project$Main$saveState(
									$author$project$Main$encodeState(updated)));
						}
					}
				}
			}
		} else {
			return _Utils_Tuple2(
				_Utils_update(
					model,
					{
						a: A2($elm$core$List$cons, 'An unreadable card exchange offer was ignored.', model.a)
					}),
				$elm$core$Platform$Cmd$none);
		}
	});
var $author$project$Main$tradeCancelAckPacket = function (transactionId) {
	return $elm$json$Json$Encode$object(
		_List_fromArray(
			[
				_Utils_Tuple2(
				't',
				$elm$json$Json$Encode$string('tradeCancelAck')),
				_Utils_Tuple2(
				'v',
				$elm$json$Json$Encode$int($author$project$Main$battleRuleVersion)),
				_Utils_Tuple2(
				'x',
				$elm$json$Json$Encode$string(transactionId))
			]));
};
var $author$project$Main$receiveTradeCancel = F2(
	function (value, model) {
		var _v0 = A2($elm$json$Json$Decode$decodeValue, $author$project$Main$battleTransactionPacketDecoder, value);
		if (!_v0.$) {
			var _v1 = _v0.a;
			var version = _v1.a;
			var transactionId = _v1.b;
			var _v2 = model.i;
			if (!_v2.$) {
				var peer = _v2.a;
				if (!_Utils_eq(version, $author$project$Main$battleRuleVersion)) {
					return _Utils_Tuple2(model, $elm$core$Platform$Cmd$none);
				} else {
					var _v3 = model.h;
					if (!_v3.$) {
						var session = _v3.a;
						if (_Utils_eq(peer.b, session.l) && _Utils_eq(transactionId, session.f)) {
							if (session.k === 4) {
								return _Utils_Tuple2(
									_Utils_update(
										model,
										{
											a: A2($elm$core$List$cons, 'A cancel request arrived after the exchange was committed; reconnect to finish delivery.', model.a)
										}),
									$elm$core$Platform$Cmd$none);
							} else {
								var updated = _Utils_update(
									model,
									{
										a: A2($elm$core$List$cons, 'The other player cancelled the card exchange.', model.a),
										h: $elm$core$Maybe$Nothing,
										m: _List_Nil
									});
								return _Utils_Tuple2(
									updated,
									$elm$core$Platform$Cmd$batch(
										_List_fromArray(
											[
												$author$project$Main$saveState(
												$author$project$Main$encodeState(updated)),
												A3(
												$author$project$Main$sendTradePacket,
												peer.b,
												transactionId,
												$author$project$Main$tradeCancelAckPacket(transactionId))
											])));
							}
						} else {
							return _Utils_Tuple2(
								model,
								A3(
									$author$project$Main$sendTradePacket,
									peer.b,
									transactionId,
									$author$project$Main$tradeCancelAckPacket(transactionId)));
						}
					} else {
						return _Utils_Tuple2(
							model,
							A3(
								$author$project$Main$sendTradePacket,
								peer.b,
								transactionId,
								$author$project$Main$tradeCancelAckPacket(transactionId)));
					}
				}
			} else {
				return _Utils_Tuple2(model, $elm$core$Platform$Cmd$none);
			}
		} else {
			return _Utils_Tuple2(
				_Utils_update(
					model,
					{
						a: A2($elm$core$List$cons, 'An unreadable card exchange cancellation was ignored.', model.a)
					}),
				$elm$core$Platform$Cmd$none);
		}
	});
var $author$project$Main$TradeCommit = F4(
	function (version, transactionId, offeredIds, returnIds) {
		return {a7: version, bS: returnIds, bT: offeredIds, f: transactionId};
	});
var $author$project$Main$tradeCommitPacketDecoder = A5(
	$elm$json$Json$Decode$map4,
	$author$project$Main$TradeCommit,
	A2($elm$json$Json$Decode$field, 'v', $elm$json$Json$Decode$int),
	A2($elm$json$Json$Decode$field, 'x', $elm$json$Json$Decode$string),
	A2(
		$elm$json$Json$Decode$field,
		'a',
		$elm$json$Json$Decode$list($elm$json$Json$Decode$string)),
	A2(
		$elm$json$Json$Decode$field,
		'b',
		$elm$json$Json$Decode$list($elm$json$Json$Decode$string)));
var $author$project$Main$receiveTradeCommit = F2(
	function (value, model) {
		var _v0 = A2($elm$json$Json$Decode$decodeValue, $author$project$Main$tradeCommitPacketDecoder, value);
		if (!_v0.$) {
			var commit = _v0.a;
			if (!_Utils_eq(commit.a7, $author$project$Main$battleRuleVersion)) {
				return _Utils_Tuple2(
					_Utils_update(
						model,
						{
							a: A2($elm$core$List$cons, 'The player uses an unsupported card exchange version.', model.a)
						}),
					$elm$core$Platform$Cmd$none);
			} else {
				if (A2($elm$core$List$member, commit.f, model.Q)) {
					return _Utils_Tuple2(
						model,
						A2(
							$author$project$Main$sendBattlePacket,
							A2(
								$elm$core$Maybe$map,
								function ($) {
									return $.b;
								},
								model.i),
							$author$project$Main$tradeAckPacket(commit.f)));
				} else {
					var _v1 = _Utils_Tuple2(model.i, model.h);
					if ((!_v1.a.$) && (!_v1.b.$)) {
						var peer = _v1.a.a;
						var session = _v1.b.a;
						if ((!_Utils_eq(peer.b, session.l)) || ((!_Utils_eq(commit.f, session.f)) || ((session.k !== 2) || ((!_Utils_eq(
							commit.bT,
							A2(
								$elm$core$List$map,
								function ($) {
									return $.b;
								},
								session.v))) || (!_Utils_eq(
							commit.bS,
							A2(
								$elm$core$List$map,
								function ($) {
									return $.b;
								},
								session.p))))))) {
							return _Utils_Tuple2(
								_Utils_update(
									model,
									{
										a: A2($elm$core$List$cons, 'The card exchange confirmation did not match the agreed cards.', model.a)
									}),
								$elm$core$Platform$Cmd$none);
						} else {
							if ((!$author$project$Main$tradeCardsValid(session.v)) || ((!$author$project$Main$tradeCardsValid(session.p)) || (!A2($author$project$Main$tradeCardsAvailable, model, session.p)))) {
								return _Utils_Tuple2(
									_Utils_update(
										model,
										{
											a: A2($elm$core$List$cons, 'The agreed cards are no longer available; the exchange was not completed.', model.a)
										}),
									$elm$core$Platform$Cmd$none);
							} else {
								var swapped = A4($author$project$Main$applyTradeCards, commit.f, model, session.p, session.v);
								var updated = _Utils_update(
									swapped,
									{
										a: A2(
											$elm$core$List$cons,
											'Exchange complete: received ' + ($author$project$Main$cardNames(session.v) + (' for ' + ($author$project$Main$cardNames(session.p) + '.'))),
											model.a),
										h: $elm$core$Maybe$Nothing,
										m: _List_Nil,
										Q: A2($elm$core$List$cons, commit.f, model.Q)
									});
								return _Utils_Tuple2(
									updated,
									$elm$core$Platform$Cmd$batch(
										_List_fromArray(
											[
												$author$project$Main$saveState(
												$author$project$Main$encodeState(updated)),
												A2(
												$author$project$Main$sendBattlePacket,
												$elm$core$Maybe$Just(peer.b),
												$author$project$Main$tradeAckPacket(commit.f))
											])));
							}
						}
					} else {
						return _Utils_Tuple2(
							_Utils_update(
								model,
								{
									a: A2($elm$core$List$cons, 'A card exchange confirmation arrived without its matching offer.', model.a)
								}),
							$elm$core$Platform$Cmd$none);
					}
				}
			}
		} else {
			return _Utils_Tuple2(
				_Utils_update(
					model,
					{
						a: A2($elm$core$List$cons, 'An unreadable card exchange confirmation was ignored.', model.a)
					}),
				$elm$core$Platform$Cmd$none);
		}
	});
var $author$project$Main$receiveTradeCounter = F2(
	function (value, model) {
		var _v0 = A2($elm$json$Json$Decode$decodeValue, $author$project$Main$tradeCardListPacketDecoder, value);
		if (!_v0.$) {
			var _v1 = _v0.a;
			var version = _v1.a;
			var transactionId = _v1.b;
			var returnCards = _v1.c;
			var _v2 = _Utils_Tuple2(model.i, model.h);
			if ((!_v2.a.$) && (!_v2.b.$)) {
				var peer = _v2.a.a;
				var session = _v2.b.a;
				if (_Utils_eq(version, $author$project$Main$battleRuleVersion) && (_Utils_eq(peer.b, session.l) && (_Utils_eq(transactionId, session.f) && (((session.k === 3) || (session.k === 4)) && _Utils_eq(returnCards, session.v))))) {
					return _Utils_Tuple2(model, $elm$core$Platform$Cmd$none);
				} else {
					if ((!_Utils_eq(version, $author$project$Main$battleRuleVersion)) || ((!_Utils_eq(peer.b, session.l)) || ((!_Utils_eq(transactionId, session.f)) || (!(!session.k))))) {
						return _Utils_Tuple2(
							_Utils_update(
								model,
								{
									a: A2($elm$core$List$cons, 'A card exchange response did not match the pending offer.', model.a)
								}),
							$elm$core$Platform$Cmd$none);
					} else {
						if (!$author$project$Main$tradeCardsValid(returnCards)) {
							return _Utils_Tuple2(
								_Utils_update(
									model,
									{
										a: A2($elm$core$List$cons, 'The return offer had invalid or repeated cards and was rejected.', model.a)
									}),
								$elm$core$Platform$Cmd$none);
						} else {
							if (!$author$project$Main$tradePacketFits(
								$author$project$Main$tradeCommitPacket(
									_Utils_update(
										session,
										{v: returnCards})))) {
								var updatedSession = _Utils_update(
									session,
									{k: 5});
								var updated = _Utils_update(
									model,
									{
										a: A2($elm$core$List$cons, 'The complete exchange exceeds the Bluetooth confirmation limit. Cancelling it safely.', model.a),
										h: $elm$core$Maybe$Just(updatedSession)
									});
								return _Utils_Tuple2(
									updated,
									$elm$core$Platform$Cmd$batch(
										_List_fromArray(
											[
												$author$project$Main$saveState(
												$author$project$Main$encodeState(updated)),
												A3(
												$author$project$Main$sendTradePacket,
												peer.b,
												transactionId,
												$author$project$Main$tradeCancelPacket(transactionId))
											])));
							} else {
								var updatedSession = _Utils_update(
									session,
									{k: 3, v: returnCards});
								var updated = _Utils_update(
									model,
									{
										a: A2(
											$elm$core$List$cons,
											'Return offer received: ' + ($author$project$Main$cardNames(returnCards) + '. Review the full exchange.'),
											model.a),
										h: $elm$core$Maybe$Just(updatedSession)
									});
								return _Utils_Tuple2(
									updated,
									$author$project$Main$saveState(
										$author$project$Main$encodeState(updated)));
							}
						}
					}
				}
			} else {
				return _Utils_Tuple2(
					_Utils_update(
						model,
						{
							a: A2($elm$core$List$cons, 'A card exchange response arrived without its matching offer.', model.a)
						}),
					$elm$core$Platform$Cmd$none);
			}
		} else {
			return _Utils_Tuple2(
				_Utils_update(
					model,
					{
						a: A2($elm$core$List$cons, 'An unreadable card exchange response was ignored.', model.a)
					}),
				$elm$core$Platform$Cmd$none);
		}
	});
var $author$project$Main$receiveTradeCancelAck = F2(
	function (value, model) {
		var _v0 = A2($elm$json$Json$Decode$decodeValue, $author$project$Main$battleTransactionPacketDecoder, value);
		if (!_v0.$) {
			var _v1 = _v0.a;
			var version = _v1.a;
			var transactionId = _v1.b;
			var _v2 = _Utils_Tuple2(model.i, model.h);
			if ((!_v2.a.$) && (!_v2.b.$)) {
				var peer = _v2.a.a;
				var session = _v2.b.a;
				if ((!_Utils_eq(version, $author$project$Main$battleRuleVersion)) || ((!_Utils_eq(peer.b, session.l)) || ((!_Utils_eq(transactionId, session.f)) || (session.k !== 5)))) {
					return _Utils_Tuple2(model, $elm$core$Platform$Cmd$none);
				} else {
					var updated = _Utils_update(
						model,
						{
							a: A2($elm$core$List$cons, 'Card exchange cancellation confirmed. No cards changed hands.', model.a),
							h: $elm$core$Maybe$Nothing,
							m: _List_Nil
						});
					return _Utils_Tuple2(
						updated,
						$author$project$Main$saveState(
							$author$project$Main$encodeState(updated)));
				}
			} else {
				return _Utils_Tuple2(model, $elm$core$Platform$Cmd$none);
			}
		} else {
			return _Utils_Tuple2(
				_Utils_update(
					model,
					{
						a: A2($elm$core$List$cons, 'An unreadable card exchange cancellation reply was ignored.', model.a)
					}),
				$elm$core$Platform$Cmd$none);
		}
	});
var $author$project$Main$sendLocalRevealIfReady = function (model) {
	var _v0 = _Utils_Tuple3(model.P, model.at, model.ai);
	if (((!_v0.a.$) && (!_v0.b.$)) && (!_v0.c.$)) {
		var seed = _v0.a.a;
		var nonce = _v0.b.a;
		if (model.aT) {
			return _Utils_Tuple2(model, $elm$core$Platform$Cmd$none);
		} else {
			var updated = _Utils_update(
				model,
				{g: 3, aT: true});
			var packet = $elm$json$Json$Encode$object(
				_List_fromArray(
					[
						_Utils_Tuple2(
						't',
						$elm$json$Json$Encode$string('reveal')),
						_Utils_Tuple2(
						'v',
						$elm$json$Json$Encode$int($author$project$Main$battleRuleVersion)),
						_Utils_Tuple2(
						's',
						$elm$json$Json$Encode$string(seed)),
						_Utils_Tuple2(
						'n',
						$elm$json$Json$Encode$string(nonce)),
						_Utils_Tuple2(
						'o',
						A2($elm$json$Json$Encode$list, $elm$json$Json$Encode$string, updated.o))
					]));
			return _Utils_Tuple2(
				updated,
				A2($author$project$Main$sendBattlePacket, updated.H, packet));
		}
	} else {
		return _Utils_Tuple2(model, $elm$core$Platform$Cmd$none);
	}
};
var $elm$json$Json$Decode$index = _Json_decodeIndex;
var $author$project$Main$BattleCard = F4(
	function (id, name, rarity, stats) {
		return {b: id, d: name, c: stats, j: rarity};
	});
var $author$project$Main$battleRarityDecoder = A2(
	$elm$json$Json$Decode$andThen,
	function (code) {
		switch (code) {
			case 0:
				return $elm$json$Json$Decode$succeed(0);
			case 1:
				return $elm$json$Json$Decode$succeed(1);
			case 2:
				return $elm$json$Json$Decode$succeed(2);
			case 3:
				return $elm$json$Json$Decode$succeed(3);
			case 4:
				return $elm$json$Json$Decode$succeed(4);
			default:
				return $elm$json$Json$Decode$fail('Unknown battle-card rarity.');
		}
	},
	$elm$json$Json$Decode$int);
var $author$project$Main$battleStatsListDecoder = A2(
	$elm$json$Json$Decode$andThen,
	function (stats) {
		if ((((((stats.b && stats.b.b) && stats.b.b.b) && stats.b.b.b.b) && stats.b.b.b.b.b) && stats.b.b.b.b.b.b) && (!stats.b.b.b.b.b.b.b)) {
			var health = stats.a;
			var _v1 = stats.b;
			var attack = _v1.a;
			var _v2 = _v1.b;
			var defense = _v2.a;
			var _v3 = _v2.b;
			var specialAttack = _v3.a;
			var _v4 = _v3.b;
			var specialDefense = _v4.a;
			var _v5 = _v4.b;
			var speed = _v5.a;
			return $elm$json$Json$Decode$succeed(
				A6($author$project$Main$Stats, health, attack, defense, specialAttack, specialDefense, speed));
		} else {
			return $elm$json$Json$Decode$fail('Battle card must include exactly six stats.');
		}
	},
	$elm$json$Json$Decode$list($elm$json$Json$Decode$int));
var $author$project$Main$battleCardTupleDecoder = A5(
	$elm$json$Json$Decode$map4,
	$author$project$Main$BattleCard,
	A2($elm$json$Json$Decode$index, 0, $elm$json$Json$Decode$string),
	A2($elm$json$Json$Decode$index, 1, $elm$json$Json$Decode$string),
	A2($elm$json$Json$Decode$index, 2, $author$project$Main$battleRarityDecoder),
	A2($elm$json$Json$Decode$index, 3, $author$project$Main$battleStatsListDecoder));
var $author$project$Main$battleCardObjectDecoder = A5(
	$elm$json$Json$Decode$map4,
	$author$project$Main$BattleCard,
	A2($elm$json$Json$Decode$field, 'i', $elm$json$Json$Decode$string),
	A2($elm$json$Json$Decode$field, 'n', $elm$json$Json$Decode$string),
	A2($elm$json$Json$Decode$field, 'r', $author$project$Main$battleRarityDecoder),
	A2($elm$json$Json$Decode$field, 's', $author$project$Main$battleStatsListDecoder));
var $author$project$Main$battleCardDecoder = $elm$json$Json$Decode$oneOf(
	_List_fromArray(
		[$author$project$Main$battleCardTupleDecoder, $author$project$Main$battleCardObjectDecoder]));
var $author$project$Main$battleDeckPacketDecoder = A3(
	$elm$json$Json$Decode$map2,
	$elm$core$Tuple$pair,
	A2($elm$json$Json$Decode$field, 'v', $elm$json$Json$Decode$int),
	A2(
		$elm$json$Json$Decode$field,
		'd',
		$elm$json$Json$Decode$list($author$project$Main$battleCardDecoder)));
var $author$project$Main$verifyBattleReveal = _Platform_outgoingPort('verifyBattleReveal', $elm$core$Basics$identity);
var $author$project$Main$BattleReveal = F4(
	function (version, seed, nonce, order) {
		return {a3: seed, a5: nonce, a6: order, a7: version};
	});
var $author$project$Main$battleRevealDataDecoder = A5(
	$elm$json$Json$Decode$map4,
	$author$project$Main$BattleReveal,
	A2($elm$json$Json$Decode$field, 'v', $elm$json$Json$Decode$int),
	A2($elm$json$Json$Decode$field, 's', $elm$json$Json$Decode$string),
	A2($elm$json$Json$Decode$field, 'n', $elm$json$Json$Decode$string),
	A2(
		$elm$json$Json$Decode$field,
		'o',
		$elm$json$Json$Decode$list($elm$json$Json$Decode$string)));
var $author$project$Main$maybeVerifyRemoteReveal = function (model) {
	var _v0 = _Utils_Tuple2(model.ai, model.ax);
	if ((!_v0.a.$) && (!_v0.b.$)) {
		var commitment = _v0.a.a;
		var reveal = _v0.b.a;
		if (($elm$core$List$length(model.D) !== 6) || (model.az || (!_Utils_eq(model.au, $elm$core$Maybe$Nothing)))) {
			return _Utils_Tuple2(model, $elm$core$Platform$Cmd$none);
		} else {
			var _v1 = A2($elm$json$Json$Decode$decodeValue, $author$project$Main$battleRevealDataDecoder, reveal);
			if (!_v1.$) {
				var revealData = _v1.a;
				var updated = _Utils_update(
					model,
					{az: true});
				return _Utils_Tuple2(
					updated,
					$author$project$Main$verifyBattleReveal(
						$elm$json$Json$Encode$object(
							_List_fromArray(
								[
									_Utils_Tuple2(
									'version',
									$elm$json$Json$Encode$int(revealData.a7)),
									_Utils_Tuple2(
									'seed',
									$elm$json$Json$Encode$string(revealData.a3)),
									_Utils_Tuple2(
									'nonce',
									$elm$json$Json$Encode$string(revealData.a5)),
									_Utils_Tuple2(
									'order',
									A2($elm$json$Json$Encode$list, $elm$json$Json$Encode$string, revealData.a6)),
									_Utils_Tuple2(
									'commit',
									$elm$json$Json$Encode$string(commitment)),
									_Utils_Tuple2(
									'deckIds',
									A2(
										$elm$json$Json$Encode$list,
										$elm$json$Json$Encode$string,
										A2(
											$elm$core$List$map,
											function ($) {
												return $.b;
											},
											model.D)))
								]))));
			} else {
				return A2($author$project$Main$abortBattle, 'The opponent sent an unreadable seed reveal.', model);
			}
		}
	} else {
		return _Utils_Tuple2(model, $elm$core$Platform$Cmd$none);
	}
};
var $author$project$Main$battleCommitPacketDecoder = A3(
	$elm$json$Json$Decode$map2,
	$elm$core$Tuple$pair,
	A2($elm$json$Json$Decode$field, 'v', $elm$json$Json$Decode$int),
	A2($elm$json$Json$Decode$field, 'h', $elm$json$Json$Decode$string));
var $author$project$Main$battleResultPacketDecoder = A3(
	$elm$json$Json$Decode$map2,
	$elm$core$Tuple$pair,
	A2($elm$json$Json$Decode$field, 'v', $elm$json$Json$Decode$int),
	A2($elm$json$Json$Decode$field, 'h', $elm$json$Json$Decode$string));
var $author$project$Main$resetFinishedBattleForIncoming = function (model) {
	var _v0 = model.g;
	switch (_v0) {
		case 7:
			return $author$project$Main$resetBattleSession(model);
		case 8:
			return $author$project$Main$resetBattleSession(model);
		case 9:
			return $author$project$Main$resetBattleSession(model);
		case 10:
			return $author$project$Main$resetBattleSession(model);
		default:
			return model;
	}
};
var $author$project$Main$receiveBattlePacket = F3(
	function (packetType, value, model) {
		switch (packetType) {
			case 'hello':
				return A2($author$project$Main$receivePlayerName, value, model);
			case 'deck':
				var incomingModel = $author$project$Main$resetFinishedBattleForIncoming(model);
				var _v1 = A2($elm$json$Json$Decode$decodeValue, $author$project$Main$battleDeckPacketDecoder, value);
				if (!_v1.$) {
					var _v2 = _v1.a;
					var version = _v2.a;
					var deck = _v2.b;
					if (!_Utils_eq(version, $author$project$Main$battleRuleVersion)) {
						return A2($author$project$Main$abortBattle, 'The opponent uses a different battle rule version.', incomingModel);
					} else {
						var errors = $author$project$Main$validateBattleDeck(deck);
						return (!$elm$core$List$isEmpty(errors)) ? A2(
							$author$project$Main$abortBattle,
							'The opponent\u0027s deck is invalid: ' + A2($elm$core$String$join, ' ', errors),
							incomingModel) : (((!$elm$core$List$isEmpty(incomingModel.D)) && (!_Utils_eq(incomingModel.D, deck))) ? A2($author$project$Main$abortBattle, 'The opponent changed their deck after sharing it.', incomingModel) : $author$project$Main$maybeVerifyRemoteReveal(
							_Utils_update(
								incomingModel,
								{n: '', D: deck})));
					}
				} else {
					return A2($author$project$Main$abortBattle, 'The opponent sent an unreadable battle deck.', incomingModel);
				}
			case 'commit':
				var incomingModel = $author$project$Main$resetFinishedBattleForIncoming(model);
				var _v3 = A2($elm$json$Json$Decode$decodeValue, $author$project$Main$battleCommitPacketDecoder, value);
				if (!_v3.$) {
					var _v4 = _v3.a;
					var version = _v4.a;
					var commitment = _v4.b;
					if (!_Utils_eq(version, $author$project$Main$battleRuleVersion)) {
						return A2($author$project$Main$abortBattle, 'The opponent uses a different battle rule version.', incomingModel);
					} else {
						if ($elm$core$String$length(commitment) !== 64) {
							return A2($author$project$Main$abortBattle, 'The opponent sent a malformed battle commitment.', incomingModel);
						} else {
							var updated = _Utils_update(
								incomingModel,
								{
									g: (!incomingModel.g) ? 2 : incomingModel.g,
									ai: $elm$core$Maybe$Just(commitment)
								});
							var _v5 = $author$project$Main$sendLocalRevealIfReady(updated);
							var withReveal = _v5.a;
							var revealCmd = _v5.b;
							var _v6 = $author$project$Main$maybeVerifyRemoteReveal(withReveal);
							var ready = _v6.a;
							var verifyCmd = _v6.b;
							return _Utils_Tuple2(
								ready,
								$elm$core$Platform$Cmd$batch(
									_List_fromArray(
										[revealCmd, verifyCmd])));
						}
					}
				} else {
					return A2($author$project$Main$abortBattle, 'The opponent sent an unreadable battle commitment.', incomingModel);
				}
			case 'reveal':
				var incomingModel = $author$project$Main$resetFinishedBattleForIncoming(model);
				return (!_Utils_eq(incomingModel.ax, $elm$core$Maybe$Nothing)) ? _Utils_Tuple2(incomingModel, $elm$core$Platform$Cmd$none) : $author$project$Main$maybeVerifyRemoteReveal(
					_Utils_update(
						incomingModel,
						{
							ax: $elm$core$Maybe$Just(value)
						}));
			case 'result':
				var _v7 = A2($elm$json$Json$Decode$decodeValue, $author$project$Main$battleResultPacketDecoder, value);
				if (!_v7.$) {
					var _v8 = _v7.a;
					var version = _v8.a;
					var resultHash = _v8.b;
					return (!_Utils_eq(version, $author$project$Main$battleRuleVersion)) ? A2($author$project$Main$abortBattle, 'The opponent uses a different battle rule version.', model) : (($elm$core$String$length(resultHash) !== 64) ? A2($author$project$Main$abortBattle, 'The opponent sent a malformed battle result hash.', model) : A2(
						$author$project$Main$maybeFinalizeBattle,
						_Utils_update(
							model,
							{
								a2: $elm$core$Maybe$Just(resultHash)
							}),
						$elm$core$Platform$Cmd$none));
				} else {
					return A2($author$project$Main$abortBattle, 'The opponent sent an unreadable battle result.', model);
				}
			case 'prize':
				return A2($author$project$Main$receivePrize, value, model);
			case 'trade':
				return A2($author$project$Main$receiveTrade, value, model);
			case 'tradeOffer':
				return A2($author$project$Main$receiveTradeOffer, value, model);
			case 'tradeCounter':
				return A2($author$project$Main$receiveTradeCounter, value, model);
			case 'tradeCommit':
				return A2($author$project$Main$receiveTradeCommit, value, model);
			case 'tradeCancel':
				return A2($author$project$Main$receiveTradeCancel, value, model);
			case 'tradeCancelAck':
				return A2($author$project$Main$receiveTradeCancelAck, value, model);
			case 'prizeAck':
				var _v9 = A2($elm$json$Json$Decode$decodeValue, $author$project$Main$battleTransactionPacketDecoder, value);
				if (!_v9.$) {
					var _v10 = _v9.a;
					var version = _v10.a;
					var transactionId = _v10.b;
					var fromExpectedPeer = A2(
						$elm$core$Maybe$withDefault,
						'',
						A2(
							$elm$core$Maybe$map,
							function ($) {
								return $.b;
							},
							model.i));
					var matchingEntry = $elm$core$List$head(
						A2(
							$elm$core$List$filter,
							function (entry) {
								return _Utils_eq(entry.f, transactionId);
							},
							model.F));
					if (!matchingEntry.$) {
						var entry = matchingEntry.a;
						if ((!_Utils_eq(version, $author$project$Main$battleRuleVersion)) || (!_Utils_eq(entry.l, fromExpectedPeer))) {
							return _Utils_Tuple2(model, $elm$core$Platform$Cmd$none);
						} else {
							var updated = _Utils_update(
								model,
								{
									a: A2($elm$core$List$cons, 'Prize delivery confirmed for ' + (entry.x.d + '.'), model.a),
									F: A2(
										$elm$core$List$filter,
										function (pending) {
											return !_Utils_eq(pending.f, transactionId);
										},
										model.F)
								});
							return _Utils_Tuple2(
								updated,
								$author$project$Main$saveState(
									$author$project$Main$encodeState(updated)));
						}
					} else {
						return _Utils_Tuple2(model, $elm$core$Platform$Cmd$none);
					}
				} else {
					return _Utils_Tuple2(model, $elm$core$Platform$Cmd$none);
				}
			case 'card':
				return A2($author$project$Main$receiveTradeCard, value, model);
			case 'tradeAck':
				return A2($author$project$Main$receiveTradeAck, value, model);
			default:
				return _Utils_Tuple2(
					_Utils_update(
						model,
						{
							a: A2($elm$core$List$cons, 'An unknown Bluetooth message was ignored.', model.a)
						}),
					$elm$core$Platform$Cmd$none);
		}
	});
var $author$project$Main$tradeTransferPacket = function (entry) {
	return $elm$json$Json$Encode$object(
		_List_fromArray(
			[
				_Utils_Tuple2(
				't',
				$elm$json$Json$Encode$string('trade')),
				_Utils_Tuple2(
				'v',
				$elm$json$Json$Encode$int($author$project$Main$battleRuleVersion)),
				_Utils_Tuple2(
				'x',
				$elm$json$Json$Encode$string(entry.f)),
				_Utils_Tuple2(
				'c',
				$author$project$Main$prizeCardPacket(entry.x))
			]));
};
var $author$project$Main$optionalErrorDecoder = $elm$json$Json$Decode$oneOf(
	_List_fromArray(
		[
			A2(
			$elm$json$Json$Decode$map,
			$elm$core$Maybe$Just,
			A2($elm$json$Json$Decode$field, 'error', $elm$json$Json$Decode$string)),
			$elm$json$Json$Decode$succeed($elm$core$Maybe$Nothing)
		]));
var $author$project$Main$battlePreparedDecoder = $author$project$Main$optionalErrorDecoder;
var $elm$core$List$singleton = function (value) {
	return _List_fromArray(
		[value]);
};
var $author$project$Main$localRevealPacket = function (model) {
	var _v0 = _Utils_Tuple2(model.P, model.at);
	if ((!_v0.a.$) && (!_v0.b.$)) {
		var seed = _v0.a.a;
		var nonce = _v0.b.a;
		return $elm$core$Maybe$Just(
			$elm$json$Json$Encode$object(
				_List_fromArray(
					[
						_Utils_Tuple2(
						't',
						$elm$json$Json$Encode$string('reveal')),
						_Utils_Tuple2(
						'v',
						$elm$json$Json$Encode$int($author$project$Main$battleRuleVersion)),
						_Utils_Tuple2(
						's',
						$elm$json$Json$Encode$string(seed)),
						_Utils_Tuple2(
						'n',
						$elm$json$Json$Encode$string(nonce)),
						_Utils_Tuple2(
						'o',
						A2($elm$json$Json$Encode$list, $elm$json$Json$Encode$string, model.o))
					])));
	} else {
		return $elm$core$Maybe$Nothing;
	}
};
var $author$project$Main$battleRecoveryPackets = function (model) {
	if (model.ah) {
		return _List_Nil;
	} else {
		var _v0 = model.aR;
		if (_v0.$ === 1) {
			return _List_Nil;
		} else {
			var commitment = _v0.a;
			return _Utils_ap(
				_List_fromArray(
					[
						$author$project$Main$localDeckPacket(model),
						$elm$json$Json$Encode$object(
						_List_fromArray(
							[
								_Utils_Tuple2(
								't',
								$elm$json$Json$Encode$string('commit')),
								_Utils_Tuple2(
								'v',
								$elm$json$Json$Encode$int($author$project$Main$battleRuleVersion)),
								_Utils_Tuple2(
								'h',
								$elm$json$Json$Encode$string(commitment))
							]))
					]),
				_Utils_ap(
					model.aT ? A2(
						$elm$core$Maybe$withDefault,
						_List_Nil,
						A2(
							$elm$core$Maybe$map,
							$elm$core$List$singleton,
							$author$project$Main$localRevealPacket(model))) : _List_Nil,
					A2(
						$elm$core$Maybe$withDefault,
						_List_Nil,
						A2(
							$elm$core$Maybe$map,
							function (resultHash) {
								return _List_fromArray(
									[
										$elm$json$Json$Encode$object(
										_List_fromArray(
											[
												_Utils_Tuple2(
												't',
												$elm$json$Json$Encode$string('result')),
												_Utils_Tuple2(
												'v',
												$elm$json$Json$Encode$int($author$project$Main$battleRuleVersion)),
												_Utils_Tuple2(
												'h',
												$elm$json$Json$Encode$string(resultHash))
											]))
									]);
							},
							model.ay))));
		}
	}
};
var $elm$json$Json$Decode$map6 = _Json_map6;
var $elm$json$Json$Decode$map7 = _Json_map7;
var $elm$json$Json$Decode$float = _Json_decodeFloat;
var $author$project$Main$DuelResult = F6(
	function (winner, rounds, hpA, hpB, scoreA, scoreB) {
		return {bb: hpA, bc: hpB, bf: rounds, aB: scoreA, aC: scoreB, K: winner};
	});
var $author$project$Main$BattleResult = F7(
	function (scoreA, scoreB, winner, prizeIndex, duels, speedA, speedB) {
		return {by: duels, aB: scoreA, aC: scoreB, bg: speedA, bh: speedB, K: winner, bU: prizeIndex};
	});
var $author$project$Main$battleResultDecoder = A8(
	$elm$json$Json$Decode$map7,
	$author$project$Main$BattleResult,
	A2($elm$json$Json$Decode$field, 'scoreA', $elm$json$Json$Decode$float),
	A2($elm$json$Json$Decode$field, 'scoreB', $elm$json$Json$Decode$float),
	A2($elm$json$Json$Decode$field, 'winner', $elm$json$Json$Decode$string),
	A2($elm$json$Json$Decode$field, 'prizeIndex', $elm$json$Json$Decode$int),
	A2(
		$elm$json$Json$Decode$field,
		'duels',
		$elm$json$Json$Decode$list(
			A7(
				$elm$json$Json$Decode$map6,
				$author$project$Main$DuelResult,
				A2($elm$json$Json$Decode$field, 'winner', $elm$json$Json$Decode$string),
				A2($elm$json$Json$Decode$field, 'rounds', $elm$json$Json$Decode$int),
				A2($elm$json$Json$Decode$field, 'hpA', $elm$json$Json$Decode$int),
				A2($elm$json$Json$Decode$field, 'hpB', $elm$json$Json$Decode$int),
				A2($elm$json$Json$Decode$field, 'scoreA', $elm$json$Json$Decode$float),
				A2($elm$json$Json$Decode$field, 'scoreB', $elm$json$Json$Decode$float)))),
	A2($elm$json$Json$Decode$field, 'speedA', $elm$json$Json$Decode$int),
	A2($elm$json$Json$Decode$field, 'speedB', $elm$json$Json$Decode$int));
var $author$project$Main$battleResolvedDecoder = A4(
	$elm$json$Json$Decode$map3,
	F3(
		function (error, result, hash) {
			return _Utils_Tuple3(error, result, hash);
		}),
	$author$project$Main$optionalErrorDecoder,
	$elm$json$Json$Decode$oneOf(
		_List_fromArray(
			[
				A2($elm$json$Json$Decode$map, $elm$core$Maybe$Just, $author$project$Main$battleResultDecoder),
				$elm$json$Json$Decode$succeed($elm$core$Maybe$Nothing)
			])),
	$elm$json$Json$Decode$oneOf(
		_List_fromArray(
			[
				A2($elm$json$Json$Decode$field, 'hash', $elm$json$Json$Decode$string),
				$elm$json$Json$Decode$succeed('')
			])));
var $author$project$Main$battleWriteResultDecoder = A3(
	$elm$json$Json$Decode$map2,
	F2(
		function (success, status) {
			return _Utils_Tuple2(success, status);
		}),
	A2($elm$json$Json$Decode$field, 'success', $elm$json$Json$Decode$bool),
	A2($elm$json$Json$Decode$field, 'status', $elm$json$Json$Decode$string));
var $author$project$Main$battlePreparedDataDecoder = A4(
	$elm$json$Json$Decode$map3,
	F3(
		function (seed, nonce, commitment) {
			return _Utils_Tuple3(seed, nonce, commitment);
		}),
	A2($elm$json$Json$Decode$field, 'seed', $elm$json$Json$Decode$string),
	A2($elm$json$Json$Decode$field, 'nonce', $elm$json$Json$Decode$string),
	A2($elm$json$Json$Decode$field, 'commit', $elm$json$Json$Decode$string));
var $author$project$Main$BattleRevealCheck = F5(
	function (valid, seed, nonce, order, error) {
		return {a3: seed, a4: error, a5: nonce, a6: order, bE: valid};
	});
var $author$project$Main$battleRevealResultDecoder = A6(
	$elm$json$Json$Decode$map5,
	$author$project$Main$BattleRevealCheck,
	A2($elm$json$Json$Decode$field, 'valid', $elm$json$Json$Decode$bool),
	$elm$json$Json$Decode$oneOf(
		_List_fromArray(
			[
				A2($elm$json$Json$Decode$field, 'seed', $elm$json$Json$Decode$string),
				$elm$json$Json$Decode$succeed('')
			])),
	$elm$json$Json$Decode$oneOf(
		_List_fromArray(
			[
				A2($elm$json$Json$Decode$field, 'nonce', $elm$json$Json$Decode$string),
				$elm$json$Json$Decode$succeed('')
			])),
	$elm$json$Json$Decode$oneOf(
		_List_fromArray(
			[
				A2(
				$elm$json$Json$Decode$field,
				'order',
				$elm$json$Json$Decode$list($elm$json$Json$Decode$string)),
				$elm$json$Json$Decode$succeed(_List_Nil)
			])),
	$elm$json$Json$Decode$oneOf(
		_List_fromArray(
			[
				A2($elm$json$Json$Decode$field, 'error', $elm$json$Json$Decode$string),
				$elm$json$Json$Decode$succeed('')
			])));
var $author$project$Main$update = F2(
	function (msg, model) {
		update:
		while (true) {
			switch (msg.$) {
				case 0:
					return $author$project$Main$canDraw(model) ? _Utils_Tuple2(
						_Utils_update(
							model,
							{aL: true}),
						A2(
							$elm$random$Random$generate,
							$author$project$Main$GotCards,
							A2(
								$elm$random$Random$list,
								$author$project$Main$cardsPerDrawFor(model),
								$author$project$Main$cardGenerator(model.a8)))) : _Utils_Tuple2(model, $elm$core$Platform$Cmd$none);
				case 1:
					var generated = msg.a;
					var usedToken = model.B && ($author$project$Main$remainingCooldownMs(model) > 0);
					var cards = A2(
						$elm$core$List$indexedMap,
						F2(
							function (index, template) {
								return {
									b: 'card-' + ($elm$core$String$fromInt(model._) + ('-' + $elm$core$String$fromInt(model.af + index))),
									d: template.d,
									c: template.c,
									N: template.N,
									j: template.j
								};
							}),
						generated);
					var newModel = _Utils_update(
						model,
						{
							c: A2(
								$author$project$Main$recordPackDraw,
								$elm$core$List$length(cards),
								model.c),
							J: usedToken ? (model.J - $author$project$Main$tokensForDraw) : model.J,
							C: cards,
							e: _Utils_ap(cards, model.e),
							af: model.af + $elm$core$List$length(cards),
							aL: false,
							ag: model._,
							aj: true,
							B: true
						});
					return _Utils_Tuple2(
						newModel,
						$author$project$Main$saveState(
							$author$project$Main$encodeState(newModel)));
				case 2:
					return _Utils_Tuple2(
						_Utils_update(
							model,
							{aj: !model.aj}),
						$elm$core$Platform$Cmd$none);
				case 3:
					var cardId = msg.a;
					if (($author$project$Main$battleLocked(model) && A2($elm$core$List$member, cardId, model.o)) || A2(
						$elm$core$Maybe$withDefault,
						false,
						A2(
							$elm$core$Maybe$map,
							function (session) {
								return A2(
									$elm$core$List$any,
									function (card) {
										return _Utils_eq(card.b, cardId);
									},
									session.p);
							},
							model.h))) {
						return _Utils_Tuple2(model, $elm$core$Platform$Cmd$none);
					} else {
						var discarded = $elm$core$List$head(
							A2(
								$elm$core$List$filter,
								function (card) {
									return _Utils_eq(card.b, cardId);
								},
								model.e));
						var tokensGained = A2(
							$elm$core$Maybe$withDefault,
							0,
							A2(
								$elm$core$Maybe$map,
								A2(
									$elm$core$Basics$composeR,
									function ($) {
										return $.j;
									},
									$author$project$Main$tokensForRarity),
								discarded));
						var newModel = _Utils_update(
							model,
							{
								J: model.J + tokensGained,
								C: A2(
									$elm$core$List$filter,
									function (card) {
										return !_Utils_eq(card.b, cardId);
									},
									model.C),
								e: A2(
									$elm$core$List$filter,
									function (card) {
										return !_Utils_eq(card.b, cardId);
									},
									model.e),
								w: _Utils_eq(
									model.w,
									$elm$core$Maybe$Just(cardId)) ? $elm$core$Maybe$Nothing : model.w,
								o: A2(
									$elm$core$List$filter,
									$elm$core$Basics$neq(cardId),
									model.o)
							});
						return _Utils_Tuple2(
							newModel,
							$author$project$Main$saveState(
								$author$project$Main$encodeState(newModel)));
					}
				case 4:
					var time = msg.a;
					return _Utils_Tuple2(
						_Utils_update(
							model,
							{
								_: $elm$time$Time$posixToMillis(time)
							}),
						$elm$core$Platform$Cmd$none);
				case 5:
					var time = msg.a;
					return _Utils_Tuple2(
						_Utils_update(
							model,
							{
								_: $elm$time$Time$posixToMillis(time)
							}),
						$elm$core$Platform$Cmd$none);
				case 6:
					return _Utils_Tuple2(
						_Utils_update(
							model,
							{
								a: A2($elm$core$List$cons, 'Searching for nearby players...', model.a),
								aq: true
							}),
						$author$project$Main$scanDevices(0));
				case 7:
					var value = msg.a;
					var _v1 = A2(
						$elm$json$Json$Decode$decodeValue,
						A2($elm$json$Json$Decode$field, 'status', $elm$json$Json$Decode$string),
						value);
					if (!_v1.$) {
						var status = _v1.a;
						return _Utils_Tuple2(
							_Utils_update(
								model,
								{
									a: (status === 'Search complete') ? model.a : A2($elm$core$List$cons, status, model.a),
									aq: false
								}),
							$elm$core$Platform$Cmd$none);
					} else {
						return _Utils_Tuple2(
							_Utils_update(
								model,
								{aq: false}),
							$elm$core$Platform$Cmd$none);
					}
				case 8:
					var value = msg.a;
					var _v2 = A2($elm$json$Json$Decode$decodeValue, $author$project$Main$deviceDecoder, value);
					if (!_v2.$) {
						var device = _v2.a;
						var withoutExisting = A2(
							$elm$core$List$filter,
							function (found) {
								return !_Utils_eq(found.b, device.b);
							},
							model.aa);
						return _Utils_Tuple2(
							_Utils_update(
								model,
								{
									aa: _Utils_ap(
										withoutExisting,
										_List_fromArray(
											[device]))
								}),
							$elm$core$Platform$Cmd$none);
					} else {
						return _Utils_Tuple2(model, $elm$core$Platform$Cmd$none);
					}
				case 9:
					var deviceId = msg.a;
					var device = $elm$core$List$head(
						A2(
							$elm$core$List$filter,
							function (found) {
								return _Utils_eq(found.b, deviceId);
							},
							model.aa));
					if (!device.$) {
						var found = device.a;
						return ($author$project$Main$battleLocked(model) && (!_Utils_eq(
							model.H,
							$elm$core$Maybe$Just(deviceId)))) ? _Utils_Tuple2(
							_Utils_update(
								model,
								{n: 'Finish or reconnect to the current battle opponent first.'}),
							$elm$core$Platform$Cmd$none) : _Utils_Tuple2(
							_Utils_update(
								model,
								{
									a: A2($elm$core$List$cons, 'Connecting to ' + (found.d + '...'), model.a),
									i: $elm$core$Maybe$Nothing,
									av: 'Connecting...'
								}),
							$author$project$Main$connectDevice(deviceId));
					} else {
						return _Utils_Tuple2(model, $elm$core$Platform$Cmd$none);
					}
				case 10:
					var _v4 = model.i;
					if (!_v4.$) {
						var device = _v4.a;
						return _Utils_Tuple2(
							_Utils_update(
								model,
								{
									a: A2($elm$core$List$cons, 'Disconnecting from ' + (device.d + '...'), model.a),
									av: 'Disconnecting...'
								}),
							$author$project$Main$disconnectDevice(device.b));
					} else {
						return _Utils_Tuple2(model, $elm$core$Platform$Cmd$none);
					}
				case 11:
					var value = msg.a;
					var _v5 = A2($elm$json$Json$Decode$decodeValue, $author$project$Main$connectionDecoder, value);
					if (!_v5.$) {
						var connection = _v5.a;
						var announcePlayerName = connection.Z ? A2(
							$author$project$Main$sendBattlePacket,
							$elm$core$Maybe$Just(connection.Y),
							$author$project$Main$playerNamePacket(model.z)) : $elm$core$Platform$Cmd$none;
						var retryTradeSession = function () {
							var _v6 = _Utils_Tuple2(connection.Z, model.h);
							if (_v6.a && (!_v6.b.$)) {
								var session = _v6.b.a;
								if (!_Utils_eq(session.l, connection.Y)) {
									return $elm$core$Platform$Cmd$none;
								} else {
									var _v7 = session.k;
									switch (_v7) {
										case 0:
											return A3(
												$author$project$Main$sendTradePacket,
												session.l,
												session.f,
												$author$project$Main$tradeOfferPacket(session));
										case 2:
											return A3(
												$author$project$Main$sendTradePacket,
												session.l,
												session.f,
												$author$project$Main$tradeCounterPacket(session));
										case 4:
											return A3(
												$author$project$Main$sendTradePacket,
												session.l,
												session.f,
												$author$project$Main$tradeCommitPacket(session));
										case 5:
											return A3(
												$author$project$Main$sendTradePacket,
												session.l,
												session.f,
												$author$project$Main$tradeCancelPacket(session.f));
										default:
											return $elm$core$Platform$Cmd$none;
									}
								}
							} else {
								return $elm$core$Platform$Cmd$none;
							}
						}();
						var retryTradeOutbox = connection.Z ? $elm$core$Platform$Cmd$batch(
							A2(
								$elm$core$List$map,
								function (entry) {
									return A2(
										$author$project$Main$sendBattlePacket,
										$elm$core$Maybe$Just(entry.l),
										$author$project$Main$tradeTransferPacket(entry));
								},
								A2(
									$elm$core$List$filter,
									function (entry) {
										return _Utils_eq(entry.l, connection.Y);
									},
									model.G))) : $elm$core$Platform$Cmd$none;
						var retryPrizeOutbox = connection.Z ? $elm$core$Platform$Cmd$batch(
							A2(
								$elm$core$List$map,
								function (entry) {
									return A2(
										$author$project$Main$sendBattlePacket,
										$elm$core$Maybe$Just(entry.l),
										$author$project$Main$prizeTransferPacket(entry));
								},
								A2(
									$elm$core$List$filter,
									function (entry) {
										return _Utils_eq(entry.l, connection.Y);
									},
									model.F))) : $elm$core$Platform$Cmd$none;
						var recoverBattle = (connection.Z && _Utils_eq(
							model.H,
							$elm$core$Maybe$Just(connection.Y))) ? $elm$core$Platform$Cmd$batch(
							A2(
								$elm$core$List$map,
								$author$project$Main$sendBattlePacket(
									$elm$core$Maybe$Just(connection.Y)),
								$author$project$Main$battleRecoveryPackets(model))) : $elm$core$Platform$Cmd$none;
						var connected = connection.Z ? $elm$core$Maybe$Just(
							A2($author$project$Main$Device, connection.Y, connection.d)) : $elm$core$Maybe$Nothing;
						return _Utils_Tuple2(
							_Utils_update(
								model,
								{
									a: A2($elm$core$List$cons, connection.bi, model.a),
									H: connection.Z ? $elm$core$Maybe$Just(connection.Y) : model.H,
									A: connection.Z ? model.A : $elm$core$Maybe$Nothing,
									i: connected,
									av: connection.bi
								}),
							$elm$core$Platform$Cmd$batch(
								_List_fromArray(
									[retryPrizeOutbox, retryTradeOutbox, retryTradeSession, recoverBattle, announcePlayerName])));
					} else {
						return _Utils_Tuple2(model, $elm$core$Platform$Cmd$none);
					}
				case 12:
					return _Utils_Tuple2(
						_Utils_update(
							model,
							{aw: 'Starting...'}),
						$author$project$Main$startAdvertising(model.z));
				case 13:
					var name = msg.a;
					return (_Utils_cmp(
						$author$project$Main$utf8ByteLength(name),
						$author$project$Main$maxAdvertisingNameBytes) > 0) ? _Utils_Tuple2(
						_Utils_update(
							model,
							{
								a: A2($elm$core$List$cons, 'Advertising names must fit within 12 UTF-8 bytes.', model.a)
							}),
						$elm$core$Platform$Cmd$none) : _Utils_Tuple2(
						_Utils_update(
							model,
							{z: name}),
						$elm$core$Platform$Cmd$none);
				case 14:
					var name = $elm$core$String$trim(model.z);
					if ($elm$core$String$isEmpty(name)) {
						return _Utils_Tuple2(
							_Utils_update(
								model,
								{
									a: A2($elm$core$List$cons, 'Enter a non-empty advertising name.', model.a)
								}),
							$elm$core$Platform$Cmd$none);
					} else {
						var updated = _Utils_update(
							model,
							{z: name, aw: 'Updating...'});
						return _Utils_Tuple2(
							updated,
							$elm$core$Platform$Cmd$batch(
								_List_fromArray(
									[
										$author$project$Main$saveState(
										$author$project$Main$encodeState(updated)),
										$author$project$Main$startAdvertising(name)
									])));
					}
				case 15:
					var value = msg.a;
					var _v8 = A2(
						$elm$json$Json$Decode$decodeValue,
						A2($elm$json$Json$Decode$field, 'status', $elm$json$Json$Decode$string),
						value);
					if (!_v8.$) {
						var status = _v8.a;
						return _Utils_Tuple2(
							_Utils_update(
								model,
								{
									a: (status === 'Advertising') ? A2($elm$core$List$cons, 'Bluetooth trading is ready.', model.a) : model.a,
									aw: status
								}),
							$elm$core$Platform$Cmd$none);
					} else {
						return _Utils_Tuple2(model, $elm$core$Platform$Cmd$none);
					}
				case 16:
					var cardId = msg.a;
					var $temp$msg = $author$project$Main$ToggleTradeCard(cardId),
						$temp$model = model;
					msg = $temp$msg;
					model = $temp$model;
					continue update;
				case 17:
					var cardId = msg.a;
					var isInLegacyOutbox = A2(
						$elm$core$List$any,
						function (entry) {
							return _Utils_eq(entry.x.b, cardId);
						},
						model.G);
					var selection = A2($elm$core$List$member, cardId, model.m) ? A2(
						$elm$core$List$filter,
						$elm$core$Basics$neq(cardId),
						model.m) : _Utils_ap(
						model.m,
						_List_fromArray(
							[cardId]));
					var candidateCards = A2($author$project$Main$cardsFromIds, selection, model.e);
					var candidatePacket = function () {
						var _v10 = model.h;
						if (!_v10.$) {
							var session = _v10.a;
							return A3($author$project$Main$tradePacketForCards, 'tradeCounter', session.f, candidateCards);
						} else {
							return A3(
								$author$project$Main$tradePacketForCards,
								'tradeOffer',
								$author$project$Main$tradeTransactionId(model),
								candidateCards);
						}
					}();
					var candidatePacketsFit = $author$project$Main$tradePacketFits(candidatePacket) && function () {
						var _v9 = model.h;
						if (!_v9.$) {
							var session = _v9.a;
							return $author$project$Main$tradePacketFits(
								$author$project$Main$tradeCommitPacket(
									_Utils_update(
										session,
										{p: candidateCards})));
						} else {
							return true;
						}
					}();
					var canChoose = A2(
						$elm$core$Maybe$withDefault,
						true,
						A2(
							$elm$core$Maybe$map,
							function (session) {
								return session.k === 1;
							},
							model.h));
					var isLocked = $author$project$Main$battleLocked(model) && A2($elm$core$List$member, cardId, model.o);
					var isOwned = A2(
						$elm$core$List$any,
						function (card) {
							return _Utils_eq(card.b, cardId);
						},
						model.e);
					return ((!canChoose) || ((!isOwned) || (isLocked || isInLegacyOutbox))) ? _Utils_Tuple2(model, $elm$core$Platform$Cmd$none) : (((!A2($elm$core$List$member, cardId, model.m)) && (!candidatePacketsFit)) ? _Utils_Tuple2(
						_Utils_update(
							model,
							{
								a: A2($elm$core$List$cons, 'That card would make a Bluetooth trade message exceed the 512-byte limit. Remove cards or shorten their names, IDs, or artwork paths.', model.a)
							}),
						$elm$core$Platform$Cmd$none) : _Utils_Tuple2(
						_Utils_update(
							model,
							{w: $elm$core$Maybe$Nothing, m: selection}),
						$elm$core$Platform$Cmd$none));
				case 18:
					var cards = $author$project$Main$selectedTradeCards(model);
					var _v11 = _Utils_Tuple2(model.i, model.h);
					if ((!_v11.a.$) && (_v11.b.$ === 1)) {
						var peer = _v11.a.a;
						var _v12 = _v11.b;
						if ((!_Utils_eq(
							$elm$core$List$length(cards),
							$elm$core$List$length(model.m))) || ((!$author$project$Main$tradeCardsValid(cards)) || (!A2($author$project$Main$tradeCardsAvailable, model, cards)))) {
							return _Utils_Tuple2(
								_Utils_update(
									model,
									{
										a: A2($elm$core$List$cons, 'Choose one or more available cards to offer.', model.a)
									}),
								$elm$core$Platform$Cmd$none);
						} else {
							var session = {
								k: 0,
								l: peer.b,
								p: cards,
								v: _List_Nil,
								f: $author$project$Main$tradeTransactionId(model)
							};
							var updated = _Utils_update(
								model,
								{
									a: A2(
										$elm$core$List$cons,
										'Proposed ' + ($author$project$Main$cardNames(cards) + (' to ' + (peer.d + '.'))),
										model.a),
									h: $elm$core$Maybe$Just(session),
									m: _List_Nil
								});
							return (!$author$project$Main$tradePacketFits(
								$author$project$Main$tradeOfferPacket(session))) ? _Utils_Tuple2(
								_Utils_update(
									model,
									{
										a: A2($elm$core$List$cons, 'This Bluetooth offer exceeds the 512-byte limit. Remove cards or shorten their names and artwork paths.', model.a)
									}),
								$elm$core$Platform$Cmd$none) : _Utils_Tuple2(
								updated,
								$elm$core$Platform$Cmd$batch(
									_List_fromArray(
										[
											$author$project$Main$saveState(
											$author$project$Main$encodeState(updated)),
											A3(
											$author$project$Main$sendTradePacket,
											peer.b,
											session.f,
											$author$project$Main$tradeOfferPacket(session))
										])));
						}
					} else {
						return _Utils_Tuple2(
							_Utils_update(
								model,
								{
									a: A2($elm$core$List$cons, 'Connect to a player before proposing a card exchange.', model.a)
								}),
							$elm$core$Platform$Cmd$none);
					}
				case 19:
					var cards = $author$project$Main$selectedTradeCards(model);
					var _v13 = _Utils_Tuple2(model.h, model.i);
					if ((!_v13.a.$) && (!_v13.b.$)) {
						var session = _v13.a.a;
						var peer = _v13.b.a;
						if ((session.k !== 1) || ((!_Utils_eq(session.l, peer.b)) || ((!_Utils_eq(
							$elm$core$List$length(cards),
							$elm$core$List$length(model.m))) || ((!$author$project$Main$tradeCardsValid(cards)) || (!A2($author$project$Main$tradeCardsAvailable, model, cards)))))) {
							return _Utils_Tuple2(
								_Utils_update(
									model,
									{
										a: A2($elm$core$List$cons, 'Choose one or more available cards to offer in return.', model.a)
									}),
								$elm$core$Platform$Cmd$none);
						} else {
							var updatedSession = _Utils_update(
								session,
								{k: 2, p: cards});
							var updated = _Utils_update(
								model,
								{
									a: A2(
										$elm$core$List$cons,
										'Offered ' + ($author$project$Main$cardNames(cards) + ' in return. Waiting for confirmation.'),
										model.a),
									h: $elm$core$Maybe$Just(updatedSession),
									m: _List_Nil
								});
							return (!$author$project$Main$tradePacketFits(
								$author$project$Main$tradeCounterPacket(updatedSession))) ? _Utils_Tuple2(
								_Utils_update(
									model,
									{
										a: A2($elm$core$List$cons, 'This Bluetooth return offer exceeds the 512-byte limit. Remove cards or shorten their names and artwork paths.', model.a)
									}),
								$elm$core$Platform$Cmd$none) : ((!$author$project$Main$tradePacketFits(
								$author$project$Main$tradeCommitPacket(updatedSession))) ? _Utils_Tuple2(
								_Utils_update(
									model,
									{
										a: A2($elm$core$List$cons, 'This exchange would make its confirmation exceed the Bluetooth limit. Remove cards or shorten their IDs.', model.a)
									}),
								$elm$core$Platform$Cmd$none) : _Utils_Tuple2(
								updated,
								$elm$core$Platform$Cmd$batch(
									_List_fromArray(
										[
											$author$project$Main$saveState(
											$author$project$Main$encodeState(updated)),
											A3(
											$author$project$Main$sendTradePacket,
											peer.b,
											session.f,
											$author$project$Main$tradeCounterPacket(updatedSession))
										]))));
						}
					} else {
						return _Utils_Tuple2(
							_Utils_update(
								model,
								{
									a: A2($elm$core$List$cons, 'Reconnect to the player before sending your return offer.', model.a)
								}),
							$elm$core$Platform$Cmd$none);
					}
				case 20:
					var _v14 = _Utils_Tuple2(model.h, model.i);
					if ((!_v14.a.$) && (!_v14.b.$)) {
						var session = _v14.a.a;
						var peer = _v14.b.a;
						if ((session.k !== 3) || (!_Utils_eq(session.l, peer.b))) {
							return _Utils_Tuple2(model, $elm$core$Platform$Cmd$none);
						} else {
							var updatedSession = _Utils_update(
								session,
								{k: 4});
							var updated = _Utils_update(
								model,
								{
									a: A2($elm$core$List$cons, 'Both players agreed. Completing the card exchange...', model.a),
									h: $elm$core$Maybe$Just(updatedSession)
								});
							return _Utils_Tuple2(
								updated,
								$elm$core$Platform$Cmd$batch(
									_List_fromArray(
										[
											$author$project$Main$saveState(
											$author$project$Main$encodeState(updated)),
											A3(
											$author$project$Main$sendTradePacket,
											peer.b,
											session.f,
											$author$project$Main$tradeCommitPacket(session))
										])));
						}
					} else {
						return _Utils_Tuple2(
							_Utils_update(
								model,
								{
									a: A2($elm$core$List$cons, 'Reconnect to the player before confirming this exchange.', model.a)
								}),
							$elm$core$Platform$Cmd$none);
					}
				case 21:
					var _v15 = model.h;
					if (!_v15.$) {
						var session = _v15.a;
						if (session.k === 4) {
							return _Utils_Tuple2(
								_Utils_update(
									model,
									{
										a: A2($elm$core$List$cons, 'This exchange is already being completed; reconnect to finish it.', model.a)
									}),
								$elm$core$Platform$Cmd$none);
						} else {
							var pendingCancellation = _Utils_update(
								session,
								{k: 5});
							var cancelCmd = function () {
								var _v16 = model.i;
								if (!_v16.$) {
									var peer = _v16.a;
									return _Utils_eq(peer.b, session.l) ? A3(
										$author$project$Main$sendTradePacket,
										peer.b,
										session.f,
										$author$project$Main$tradeCancelPacket(session.f)) : $elm$core$Platform$Cmd$none;
								} else {
									return $elm$core$Platform$Cmd$none;
								}
							}();
							var updated = _Utils_update(
								model,
								{
									a: A2($elm$core$List$cons, 'Cancellation requested. The exchange will stay pending until the other player confirms it.', model.a),
									h: $elm$core$Maybe$Just(pendingCancellation),
									m: _List_Nil
								});
							return _Utils_Tuple2(
								updated,
								$elm$core$Platform$Cmd$batch(
									_List_fromArray(
										[
											$author$project$Main$saveState(
											$author$project$Main$encodeState(updated)),
											cancelCmd
										])));
						}
					} else {
						return _Utils_Tuple2(
							_Utils_update(
								model,
								{m: _List_Nil}),
							$elm$core$Platform$Cmd$none);
					}
				case 22:
					var value = msg.a;
					var _v17 = A2($elm$json$Json$Decode$decodeValue, $author$project$Main$tradeResultDecoder, value);
					if (!_v17.$) {
						var _v18 = _v17.a;
						var requestId = _v18.a;
						var succeeded = _v18.b;
						var status = _v18.c;
						var message = (_Utils_eq(
							model.A,
							$elm$core$Maybe$Just(requestId)) && succeeded) ? (status + ' Waiting for the other device to confirm.') : status;
						return _Utils_Tuple2(
							_Utils_update(
								model,
								{
									a: (succeeded && (!_Utils_eq(
										model.A,
										$elm$core$Maybe$Just(requestId)))) ? model.a : A2($elm$core$List$cons, message, model.a),
									A: _Utils_eq(
										model.A,
										$elm$core$Maybe$Just(requestId)) ? $elm$core$Maybe$Nothing : model.A
								}),
							$elm$core$Platform$Cmd$none);
					} else {
						return _Utils_Tuple2(model, $elm$core$Platform$Cmd$none);
					}
				case 23:
					var value = msg.a;
					var _v19 = A2(
						$elm$json$Json$Decode$decodeValue,
						A2($elm$json$Json$Decode$field, 't', $elm$json$Json$Decode$string),
						value);
					if (!_v19.$) {
						var packetType = _v19.a;
						return A3($author$project$Main$receiveBattlePacket, packetType, value, model);
					} else {
						var _v20 = A2($elm$json$Json$Decode$decodeValue, $author$project$Main$tradeCardDecoder, value);
						if (!_v20.$) {
							var card = _v20.a;
							if (A2(
								$elm$core$List$any,
								function (owned) {
									return _Utils_eq(owned.b, card.b);
								},
								model.e)) {
								return _Utils_Tuple2(
									_Utils_update(
										model,
										{
											a: A2($elm$core$List$cons, 'Duplicate card transfer ignored: ' + card.d, model.a)
										}),
									$elm$core$Platform$Cmd$none);
							} else {
								var newModel = _Utils_update(
									model,
									{
										a: A2($elm$core$List$cons, 'Received ' + card.d, model.a),
										e: A2($elm$core$List$cons, card, model.e)
									});
								return _Utils_Tuple2(
									newModel,
									$author$project$Main$saveState(
										$author$project$Main$encodeState(newModel)));
							}
						} else {
							return _Utils_Tuple2(
								_Utils_update(
									model,
									{
										a: A2($elm$core$List$cons, 'A nearby device sent an unreadable card; it was ignored.', model.a)
									}),
								$elm$core$Platform$Cmd$none);
						}
					}
				case 24:
					var value = msg.a;
					var saved = $author$project$Main$decodeSavedState(value);
					return _Utils_Tuple2(
						_Utils_update(
							model,
							{
								c: saved.c,
								J: saved.J,
								e: saved.e,
								af: A2(
									$elm$core$Basics$max,
									saved.af,
									$elm$core$List$length(saved.e)),
								z: saved.z,
								F: saved.F,
								G: saved.G,
								ag: saved.ag,
								h: saved.h,
								A: A2(
									$elm$core$Maybe$map,
									A2(
										$elm$core$Basics$composeR,
										function ($) {
											return $.x;
										},
										function ($) {
											return $.b;
										}),
									$elm$core$List$head(saved.G)),
								o: A2(
									$elm$core$List$filter,
									function (cardId) {
										return A2(
											$elm$core$List$any,
											function (card) {
												return _Utils_eq(card.b, cardId);
											},
											saved.e);
									},
									saved.o),
								ba: true,
								B: saved.B,
								ak: saved.ak,
								Q: saved.Q
							}),
						$author$project$Main$startAdvertising(saved.z));
				case 25:
					var tab = msg.a;
					return _Utils_Tuple2(
						_Utils_update(
							model,
							{a_: tab, w: $elm$core$Maybe$Nothing}),
						$elm$core$Platform$Cmd$none);
				case 26:
					return _Utils_Tuple2(
						_Utils_update(
							model,
							{aP: !model.aP}),
						$elm$core$Platform$Cmd$none);
				case 27:
					var filter = msg.a;
					return _Utils_Tuple2(
						_Utils_update(
							model,
							{
								V: function () {
									switch (filter) {
										case 'Common':
											return $elm$core$Maybe$Just(0);
										case 'Uncommon':
											return $elm$core$Maybe$Just(1);
										case 'Rare':
											return $elm$core$Maybe$Just(2);
										case 'Epic':
											return $elm$core$Maybe$Just(3);
										case 'Legendary':
											return $elm$core$Maybe$Just(4);
										default:
											return $elm$core$Maybe$Nothing;
									}
								}()
							}),
						$elm$core$Platform$Cmd$none);
				case 28:
					var order = msg.a;
					return _Utils_Tuple2(
						_Utils_update(
							model,
							{ad: order}),
						$elm$core$Platform$Cmd$none);
				case 29:
					var cardId = msg.a;
					return _Utils_Tuple2(
						_Utils_update(
							model,
							{
								w: $elm$core$Maybe$Just(cardId)
							}),
						$elm$core$Platform$Cmd$none);
				case 30:
					return _Utils_Tuple2(
						_Utils_update(
							model,
							{w: $elm$core$Maybe$Nothing}),
						$elm$core$Platform$Cmd$none);
				case 31:
					var cardId = msg.a;
					if ($author$project$Main$battleLocked(model) || (A2(
						$elm$core$Maybe$withDefault,
						false,
						A2(
							$elm$core$Maybe$map,
							function (session) {
								return A2(
									$elm$core$List$any,
									function (card) {
										return _Utils_eq(card.b, cardId);
									},
									session.p);
							},
							model.h)) || (!A2(
						$elm$core$List$any,
						function (card) {
							return _Utils_eq(card.b, cardId);
						},
						model.e)))) {
						return _Utils_Tuple2(model, $elm$core$Platform$Cmd$none);
					} else {
						var currentSelection = $author$project$Main$validBattleSelection(model);
						var selection = A2($elm$core$List$member, cardId, currentSelection) ? A2(
							$elm$core$List$filter,
							$elm$core$Basics$neq(cardId),
							currentSelection) : (($elm$core$List$length(currentSelection) < 6) ? _Utils_ap(
							currentSelection,
							_List_fromArray(
								[cardId])) : currentSelection);
						var newModel = _Utils_update(
							model,
							{n: '', o: selection});
						return _Utils_Tuple2(
							newModel,
							$author$project$Main$saveState(
								$author$project$Main$encodeState(newModel)));
					}
				case 32:
					var cardId = msg.a;
					var offset = msg.b;
					if ($author$project$Main$battleLocked(model)) {
						return _Utils_Tuple2(model, $elm$core$Platform$Cmd$none);
					} else {
						var newSelection = A3(
							$author$project$Main$moveSelectedCard,
							cardId,
							offset,
							$author$project$Main$validBattleSelection(model));
						var updated = _Utils_update(
							model,
							{o: newSelection});
						return _Utils_Tuple2(
							updated,
							$author$project$Main$saveState(
								$author$project$Main$encodeState(updated)));
					}
				case 33:
					var deckErrors = $author$project$Main$validateBattleDeck(
						$author$project$Main$battleDeck(model));
					if (_Utils_eq(model.i, $elm$core$Maybe$Nothing)) {
						return _Utils_Tuple2(
							_Utils_update(
								model,
								{n: 'Connect to the other player in the Trading tab before starting.'}),
							$elm$core$Platform$Cmd$none);
					} else {
						if (!_Utils_eq(model.h, $elm$core$Maybe$Nothing)) {
							return _Utils_Tuple2(
								_Utils_update(
									model,
									{n: 'Finish or cancel the card exchange before starting a battle.'}),
								$elm$core$Platform$Cmd$none);
						} else {
							if ($author$project$Main$battleLocked(model) || (model.g === 1)) {
								return _Utils_Tuple2(model, $elm$core$Platform$Cmd$none);
							} else {
								if (!$elm$core$List$isEmpty(deckErrors)) {
									return _Utils_Tuple2(
										_Utils_update(
											model,
											{
												n: A2($elm$core$String$join, ' ', deckErrors)
											}),
										$elm$core$Platform$Cmd$none);
								} else {
									var normalizedModel = _Utils_update(
										model,
										{
											o: $author$project$Main$validBattleSelection(model)
										});
									var peerId = A2(
										$elm$core$Maybe$map,
										function ($) {
											return $.b;
										},
										normalizedModel.i);
									var fresh = $author$project$Main$resetBattleSession(normalizedModel);
									var ready = _Utils_update(
										fresh,
										{
											n: '',
											g: 1,
											H: peerId,
											a$: $author$project$Main$battleDeck(normalizedModel)
										});
									return _Utils_Tuple2(
										ready,
										$author$project$Main$prepareBattle(
											$elm$json$Json$Encode$object(
												_List_fromArray(
													[
														_Utils_Tuple2(
														'version',
														$elm$json$Json$Encode$int($author$project$Main$battleRuleVersion)),
														_Utils_Tuple2(
														'order',
														A2($elm$json$Json$Encode$list, $elm$json$Json$Encode$string, ready.o))
													]))));
								}
							}
						}
					}
				case 34:
					var value = msg.a;
					var _v22 = A2($elm$json$Json$Decode$decodeValue, $author$project$Main$battlePreparedDecoder, value);
					if (!_v22.$) {
						if (!_v22.a.$) {
							var message = _v22.a.a;
							return _Utils_Tuple2(
								_Utils_update(
									model,
									{
										a: A2($elm$core$List$cons, message, model.a),
										n: message,
										g: 10
									}),
								$elm$core$Platform$Cmd$none);
						} else {
							var _v23 = _v22.a;
							var _v24 = A2($elm$json$Json$Decode$decodeValue, $author$project$Main$battlePreparedDataDecoder, value);
							if (!_v24.$) {
								var _v25 = _v24.a;
								var seed = _v25.a;
								var nonce = _v25.b;
								var commitment = _v25.c;
								var commitPacket = $elm$json$Json$Encode$object(
									_List_fromArray(
										[
											_Utils_Tuple2(
											't',
											$elm$json$Json$Encode$string('commit')),
											_Utils_Tuple2(
											'v',
											$elm$json$Json$Encode$int($author$project$Main$battleRuleVersion)),
											_Utils_Tuple2(
											'h',
											$elm$json$Json$Encode$string(commitment))
										]));
								var committed = _Utils_update(
									model,
									{
										g: 2,
										P: $elm$core$Maybe$Just(seed),
										at: $elm$core$Maybe$Just(nonce),
										aR: $elm$core$Maybe$Just(commitment)
									});
								var deckPacket = $author$project$Main$localDeckPacket(committed);
								var _v26 = $author$project$Main$sendLocalRevealIfReady(committed);
								var withReveal = _v26.a;
								var revealCmd = _v26.b;
								var _v27 = $author$project$Main$maybeVerifyRemoteReveal(withReveal);
								var ready = _v27.a;
								var verifyCmd = _v27.b;
								return _Utils_Tuple2(
									ready,
									$elm$core$Platform$Cmd$batch(
										_List_fromArray(
											[
												A2($author$project$Main$sendBattlePacket, ready.H, deckPacket),
												A2($author$project$Main$sendBattlePacket, ready.H, commitPacket),
												revealCmd,
												verifyCmd
											])));
							} else {
								return _Utils_Tuple2(
									_Utils_update(
										model,
										{n: 'Could not create the battle commitment.', g: 10}),
									$elm$core$Platform$Cmd$none);
							}
						}
					} else {
						return _Utils_Tuple2(
							_Utils_update(
								model,
								{n: 'Could not create the battle commitment.', g: 10}),
							$elm$core$Platform$Cmd$none);
					}
				case 35:
					var value = msg.a;
					var _v28 = A2($elm$json$Json$Decode$decodeValue, $author$project$Main$battleRevealResultDecoder, value);
					if (!_v28.$) {
						var checked = _v28.a;
						if (checked.bE) {
							var updated = _Utils_update(
								model,
								{
									g: 4,
									au: $elm$core$Maybe$Just(checked.a3),
									a0: $elm$core$Maybe$Just(checked.a5),
									aS: checked.a6,
									az: false
								});
							return $author$project$Main$maybeResolveBattle(updated);
						} else {
							return _Utils_Tuple2(
								_Utils_update(
									model,
									{
										a: A2(
											$elm$core$List$cons,
											(checked.a4 === '') ? 'The opponent\u0027s seed reveal was invalid.' : checked.a4,
											model.a),
										n: checked.a4,
										g: 10,
										az: false
									}),
								$elm$core$Platform$Cmd$none);
						}
					} else {
						return _Utils_Tuple2(
							_Utils_update(
								model,
								{n: 'Could not verify the opponent\u0027s battle reveal.', g: 10}),
							$elm$core$Platform$Cmd$none);
					}
				case 36:
					var value = msg.a;
					var _v29 = A2($elm$json$Json$Decode$decodeValue, $author$project$Main$battleResolvedDecoder, value);
					if (!_v29.$) {
						if (!_v29.a.a.$) {
							var _v32 = _v29.a;
							var error = _v32.a.a;
							return _Utils_Tuple2(
								_Utils_update(
									model,
									{
										a: A2($elm$core$List$cons, error, model.a),
										n: error,
										g: 10
									}),
								$elm$core$Platform$Cmd$none);
						} else {
							if (!_v29.a.b.$) {
								var _v30 = _v29.a;
								var _v31 = _v30.a;
								var result = _v30.b.a;
								var resultHash = _v30.c;
								var updated = _Utils_update(
									model,
									{
										g: 5,
										aM: $elm$core$Maybe$Just(result),
										ay: $elm$core$Maybe$Just(resultHash)
									});
								var packet = $elm$json$Json$Encode$object(
									_List_fromArray(
										[
											_Utils_Tuple2(
											't',
											$elm$json$Json$Encode$string('result')),
											_Utils_Tuple2(
											'v',
											$elm$json$Json$Encode$int($author$project$Main$battleRuleVersion)),
											_Utils_Tuple2(
											'h',
											$elm$json$Json$Encode$string(resultHash))
										]));
								return A2(
									$author$project$Main$maybeFinalizeBattle,
									updated,
									A2($author$project$Main$sendBattlePacket, updated.H, packet));
							} else {
								var _v33 = _v29.a;
								var _v34 = _v33.a;
								var _v35 = _v33.b;
								return _Utils_Tuple2(
									_Utils_update(
										model,
										{n: 'The local battle result was incomplete.', g: 10}),
									$elm$core$Platform$Cmd$none);
							}
						}
					} else {
						return _Utils_Tuple2(
							_Utils_update(
								model,
								{n: 'The local battle result could not be decoded.', g: 10}),
							$elm$core$Platform$Cmd$none);
					}
				default:
					var value = msg.a;
					var _v36 = A2($elm$json$Json$Decode$decodeValue, $author$project$Main$battleWriteResultDecoder, value);
					if (!_v36.$) {
						if (!_v36.a.a) {
							var _v37 = _v36.a;
							var status = _v37.b;
							return _Utils_Tuple2(
								_Utils_update(
									model,
									{
										a: A2($elm$core$List$cons, status, model.a),
										n: status,
										g: $author$project$Main$battleLocked(model) ? 10 : model.g
									}),
								$elm$core$Platform$Cmd$none);
						} else {
							var _v38 = _v36.a;
							return _Utils_Tuple2(model, $elm$core$Platform$Cmd$none);
						}
					} else {
						return _Utils_Tuple2(model, $elm$core$Platform$Cmd$none);
					}
			}
		}
	});
var $elm$core$Basics$never = function (_v0) {
	never:
	while (true) {
		var nvr = _v0;
		var $temp$_v0 = nvr;
		_v0 = $temp$_v0;
		continue never;
	}
};
var $elm$browser$Browser$External = function (a) {
	return {$: 1, a: a};
};
var $elm$browser$Browser$Internal = function (a) {
	return {$: 0, a: a};
};
var $elm$browser$Browser$Dom$NotFound = $elm$core$Basics$identity;
var $elm$url$Url$Http = 0;
var $elm$url$Url$Https = 1;
var $elm$core$String$slice = _String_slice;
var $elm$core$String$dropLeft = F2(
	function (n, string) {
		return (n < 1) ? string : A3(
			$elm$core$String$slice,
			n,
			$elm$core$String$length(string),
			string);
	});
var $elm$core$String$startsWith = _String_startsWith;
var $elm$core$String$left = F2(
	function (n, string) {
		return (n < 1) ? '' : A3($elm$core$String$slice, 0, n, string);
	});
var $elm$core$String$indexes = _String_indexes;
var $elm$url$Url$Url = F6(
	function (protocol, host, port_, path, query, fragment) {
		return {bs: host, bt: path, bB: port_, bC: query, bM: fragment, bO: protocol};
	});
var $elm$core$String$toInt = _String_toInt;
var $elm$core$String$contains = _String_contains;
var $elm$url$Url$chompBeforePath = F5(
	function (protocol, path, params, frag, str) {
		if ($elm$core$String$isEmpty(str) || A2($elm$core$String$contains, '@', str)) {
			return $elm$core$Maybe$Nothing;
		} else {
			var _v0 = A2($elm$core$String$indexes, ':', str);
			if (!_v0.b) {
				return $elm$core$Maybe$Just(
					A6($elm$url$Url$Url, protocol, str, $elm$core$Maybe$Nothing, path, params, frag));
			} else {
				if (!_v0.b.b) {
					var i = _v0.a;
					var _v1 = $elm$core$String$toInt(
						A2($elm$core$String$dropLeft, i + 1, str));
					if (_v1.$ === 1) {
						return $elm$core$Maybe$Nothing;
					} else {
						var port_ = _v1;
						return $elm$core$Maybe$Just(
							A6(
								$elm$url$Url$Url,
								protocol,
								A2($elm$core$String$left, i, str),
								port_,
								path,
								params,
								frag));
					}
				} else {
					return $elm$core$Maybe$Nothing;
				}
			}
		}
	});
var $elm$url$Url$chompBeforeQuery = F4(
	function (protocol, params, frag, str) {
		if ($elm$core$String$isEmpty(str)) {
			return $elm$core$Maybe$Nothing;
		} else {
			var _v0 = A2($elm$core$String$indexes, '/', str);
			if (!_v0.b) {
				return A5($elm$url$Url$chompBeforePath, protocol, '/', params, frag, str);
			} else {
				var i = _v0.a;
				return A5(
					$elm$url$Url$chompBeforePath,
					protocol,
					A2($elm$core$String$dropLeft, i, str),
					params,
					frag,
					A2($elm$core$String$left, i, str));
			}
		}
	});
var $elm$url$Url$chompBeforeFragment = F3(
	function (protocol, frag, str) {
		if ($elm$core$String$isEmpty(str)) {
			return $elm$core$Maybe$Nothing;
		} else {
			var _v0 = A2($elm$core$String$indexes, '?', str);
			if (!_v0.b) {
				return A4($elm$url$Url$chompBeforeQuery, protocol, $elm$core$Maybe$Nothing, frag, str);
			} else {
				var i = _v0.a;
				return A4(
					$elm$url$Url$chompBeforeQuery,
					protocol,
					$elm$core$Maybe$Just(
						A2($elm$core$String$dropLeft, i + 1, str)),
					frag,
					A2($elm$core$String$left, i, str));
			}
		}
	});
var $elm$url$Url$chompAfterProtocol = F2(
	function (protocol, str) {
		if ($elm$core$String$isEmpty(str)) {
			return $elm$core$Maybe$Nothing;
		} else {
			var _v0 = A2($elm$core$String$indexes, '#', str);
			if (!_v0.b) {
				return A3($elm$url$Url$chompBeforeFragment, protocol, $elm$core$Maybe$Nothing, str);
			} else {
				var i = _v0.a;
				return A3(
					$elm$url$Url$chompBeforeFragment,
					protocol,
					$elm$core$Maybe$Just(
						A2($elm$core$String$dropLeft, i + 1, str)),
					A2($elm$core$String$left, i, str));
			}
		}
	});
var $elm$url$Url$fromString = function (str) {
	return A2($elm$core$String$startsWith, 'http://', str) ? A2(
		$elm$url$Url$chompAfterProtocol,
		0,
		A2($elm$core$String$dropLeft, 7, str)) : (A2($elm$core$String$startsWith, 'https://', str) ? A2(
		$elm$url$Url$chompAfterProtocol,
		1,
		A2($elm$core$String$dropLeft, 8, str)) : $elm$core$Maybe$Nothing);
};
var $elm$browser$Browser$element = _Browser_element;
var $author$project$Main$Tick = function (a) {
	return {$: 4, a: a};
};
var $elm$core$Platform$Sub$batch = _Platform_batch;
var $elm$time$Time$Every = F2(
	function (a, b) {
		return {$: 0, a: a, b: b};
	});
var $elm$time$Time$State = F2(
	function (taggers, processes) {
		return {bL: taggers, bR: processes};
	});
var $elm$core$Dict$RBEmpty_elm_builtin = {$: -2};
var $elm$core$Dict$empty = $elm$core$Dict$RBEmpty_elm_builtin;
var $elm$time$Time$init = $elm$core$Task$succeed(
	A2($elm$time$Time$State, $elm$core$Dict$empty, $elm$core$Dict$empty));
var $elm$core$Process$kill = _Scheduler_kill;
var $elm$core$Dict$foldl = F3(
	function (func, acc, dict) {
		foldl:
		while (true) {
			if (dict.$ === -2) {
				return acc;
			} else {
				var key = dict.b;
				var value = dict.c;
				var left = dict.d;
				var right = dict.e;
				var $temp$func = func,
					$temp$acc = A3(
					func,
					key,
					value,
					A3($elm$core$Dict$foldl, func, acc, left)),
					$temp$dict = right;
				func = $temp$func;
				acc = $temp$acc;
				dict = $temp$dict;
				continue foldl;
			}
		}
	});
var $elm$core$Dict$merge = F6(
	function (leftStep, bothStep, rightStep, leftDict, rightDict, initialResult) {
		var stepState = F3(
			function (rKey, rValue, _v0) {
				stepState:
				while (true) {
					var list = _v0.a;
					var result = _v0.b;
					if (!list.b) {
						return _Utils_Tuple2(
							list,
							A3(rightStep, rKey, rValue, result));
					} else {
						var _v2 = list.a;
						var lKey = _v2.a;
						var lValue = _v2.b;
						var rest = list.b;
						if (_Utils_cmp(lKey, rKey) < 0) {
							var $temp$rKey = rKey,
								$temp$rValue = rValue,
								$temp$_v0 = _Utils_Tuple2(
								rest,
								A3(leftStep, lKey, lValue, result));
							rKey = $temp$rKey;
							rValue = $temp$rValue;
							_v0 = $temp$_v0;
							continue stepState;
						} else {
							if (_Utils_cmp(lKey, rKey) > 0) {
								return _Utils_Tuple2(
									list,
									A3(rightStep, rKey, rValue, result));
							} else {
								return _Utils_Tuple2(
									rest,
									A4(bothStep, lKey, lValue, rValue, result));
							}
						}
					}
				}
			});
		var _v3 = A3(
			$elm$core$Dict$foldl,
			stepState,
			_Utils_Tuple2(
				$elm$core$Dict$toList(leftDict),
				initialResult),
			rightDict);
		var leftovers = _v3.a;
		var intermediateResult = _v3.b;
		return A3(
			$elm$core$List$foldl,
			F2(
				function (_v4, result) {
					var k = _v4.a;
					var v = _v4.b;
					return A3(leftStep, k, v, result);
				}),
			intermediateResult,
			leftovers);
	});
var $elm$core$Dict$Black = 1;
var $elm$core$Dict$Red = 0;
var $elm$core$Dict$RBNode_elm_builtin = F5(
	function (a, b, c, d, e) {
		return {$: -1, a: a, b: b, c: c, d: d, e: e};
	});
var $elm$core$Dict$balance = F5(
	function (color, key, value, left, right) {
		if ((right.$ === -1) && (!right.a)) {
			var _v1 = right.a;
			var rK = right.b;
			var rV = right.c;
			var rLeft = right.d;
			var rRight = right.e;
			if ((left.$ === -1) && (!left.a)) {
				var _v3 = left.a;
				var lK = left.b;
				var lV = left.c;
				var lLeft = left.d;
				var lRight = left.e;
				return A5(
					$elm$core$Dict$RBNode_elm_builtin,
					0,
					key,
					value,
					A5($elm$core$Dict$RBNode_elm_builtin, 1, lK, lV, lLeft, lRight),
					A5($elm$core$Dict$RBNode_elm_builtin, 1, rK, rV, rLeft, rRight));
			} else {
				return A5(
					$elm$core$Dict$RBNode_elm_builtin,
					color,
					rK,
					rV,
					A5($elm$core$Dict$RBNode_elm_builtin, 0, key, value, left, rLeft),
					rRight);
			}
		} else {
			if ((((left.$ === -1) && (!left.a)) && (left.d.$ === -1)) && (!left.d.a)) {
				var _v5 = left.a;
				var lK = left.b;
				var lV = left.c;
				var _v6 = left.d;
				var _v7 = _v6.a;
				var llK = _v6.b;
				var llV = _v6.c;
				var llLeft = _v6.d;
				var llRight = _v6.e;
				var lRight = left.e;
				return A5(
					$elm$core$Dict$RBNode_elm_builtin,
					0,
					lK,
					lV,
					A5($elm$core$Dict$RBNode_elm_builtin, 1, llK, llV, llLeft, llRight),
					A5($elm$core$Dict$RBNode_elm_builtin, 1, key, value, lRight, right));
			} else {
				return A5($elm$core$Dict$RBNode_elm_builtin, color, key, value, left, right);
			}
		}
	});
var $elm$core$Basics$compare = _Utils_compare;
var $elm$core$Dict$insertHelp = F3(
	function (key, value, dict) {
		if (dict.$ === -2) {
			return A5($elm$core$Dict$RBNode_elm_builtin, 0, key, value, $elm$core$Dict$RBEmpty_elm_builtin, $elm$core$Dict$RBEmpty_elm_builtin);
		} else {
			var nColor = dict.a;
			var nKey = dict.b;
			var nValue = dict.c;
			var nLeft = dict.d;
			var nRight = dict.e;
			var _v1 = A2($elm$core$Basics$compare, key, nKey);
			switch (_v1) {
				case 0:
					return A5(
						$elm$core$Dict$balance,
						nColor,
						nKey,
						nValue,
						A3($elm$core$Dict$insertHelp, key, value, nLeft),
						nRight);
				case 1:
					return A5($elm$core$Dict$RBNode_elm_builtin, nColor, nKey, value, nLeft, nRight);
				default:
					return A5(
						$elm$core$Dict$balance,
						nColor,
						nKey,
						nValue,
						nLeft,
						A3($elm$core$Dict$insertHelp, key, value, nRight));
			}
		}
	});
var $elm$core$Dict$insert = F3(
	function (key, value, dict) {
		var _v0 = A3($elm$core$Dict$insertHelp, key, value, dict);
		if ((_v0.$ === -1) && (!_v0.a)) {
			var _v1 = _v0.a;
			var k = _v0.b;
			var v = _v0.c;
			var l = _v0.d;
			var r = _v0.e;
			return A5($elm$core$Dict$RBNode_elm_builtin, 1, k, v, l, r);
		} else {
			var x = _v0;
			return x;
		}
	});
var $elm$core$Dict$get = F2(
	function (targetKey, dict) {
		get:
		while (true) {
			if (dict.$ === -2) {
				return $elm$core$Maybe$Nothing;
			} else {
				var key = dict.b;
				var value = dict.c;
				var left = dict.d;
				var right = dict.e;
				var _v1 = A2($elm$core$Basics$compare, targetKey, key);
				switch (_v1) {
					case 0:
						var $temp$targetKey = targetKey,
							$temp$dict = left;
						targetKey = $temp$targetKey;
						dict = $temp$dict;
						continue get;
					case 1:
						return $elm$core$Maybe$Just(value);
					default:
						var $temp$targetKey = targetKey,
							$temp$dict = right;
						targetKey = $temp$targetKey;
						dict = $temp$dict;
						continue get;
				}
			}
		}
	});
var $elm$time$Time$addMySub = F2(
	function (_v0, state) {
		var interval = _v0.a;
		var tagger = _v0.b;
		var _v1 = A2($elm$core$Dict$get, interval, state);
		if (_v1.$ === 1) {
			return A3(
				$elm$core$Dict$insert,
				interval,
				_List_fromArray(
					[tagger]),
				state);
		} else {
			var taggers = _v1.a;
			return A3(
				$elm$core$Dict$insert,
				interval,
				A2($elm$core$List$cons, tagger, taggers),
				state);
		}
	});
var $elm$core$Process$spawn = _Scheduler_spawn;
var $elm$core$Platform$sendToSelf = _Platform_sendToSelf;
var $elm$time$Time$setInterval = _Time_setInterval;
var $elm$time$Time$spawnHelp = F3(
	function (router, intervals, processes) {
		if (!intervals.b) {
			return $elm$core$Task$succeed(processes);
		} else {
			var interval = intervals.a;
			var rest = intervals.b;
			var spawnTimer = $elm$core$Process$spawn(
				A2(
					$elm$time$Time$setInterval,
					interval,
					A2($elm$core$Platform$sendToSelf, router, interval)));
			var spawnRest = function (id) {
				return A3(
					$elm$time$Time$spawnHelp,
					router,
					rest,
					A3($elm$core$Dict$insert, interval, id, processes));
			};
			return A2($elm$core$Task$andThen, spawnRest, spawnTimer);
		}
	});
var $elm$time$Time$onEffects = F3(
	function (router, subs, _v0) {
		var processes = _v0.bR;
		var newTaggers = A3($elm$core$List$foldl, $elm$time$Time$addMySub, $elm$core$Dict$empty, subs);
		var rightStep = F3(
			function (_v6, id, _v7) {
				var spawns = _v7.a;
				var existing = _v7.b;
				var kills = _v7.c;
				return _Utils_Tuple3(
					spawns,
					existing,
					A2(
						$elm$core$Task$andThen,
						function (_v5) {
							return kills;
						},
						$elm$core$Process$kill(id)));
			});
		var leftStep = F3(
			function (interval, taggers, _v4) {
				var spawns = _v4.a;
				var existing = _v4.b;
				var kills = _v4.c;
				return _Utils_Tuple3(
					A2($elm$core$List$cons, interval, spawns),
					existing,
					kills);
			});
		var bothStep = F4(
			function (interval, taggers, id, _v3) {
				var spawns = _v3.a;
				var existing = _v3.b;
				var kills = _v3.c;
				return _Utils_Tuple3(
					spawns,
					A3($elm$core$Dict$insert, interval, id, existing),
					kills);
			});
		var _v1 = A6(
			$elm$core$Dict$merge,
			leftStep,
			bothStep,
			rightStep,
			newTaggers,
			processes,
			_Utils_Tuple3(
				_List_Nil,
				$elm$core$Dict$empty,
				$elm$core$Task$succeed(0)));
		var spawnList = _v1.a;
		var existingDict = _v1.b;
		var killTask = _v1.c;
		return A2(
			$elm$core$Task$andThen,
			function (newProcesses) {
				return $elm$core$Task$succeed(
					A2($elm$time$Time$State, newTaggers, newProcesses));
			},
			A2(
				$elm$core$Task$andThen,
				function (_v2) {
					return A3($elm$time$Time$spawnHelp, router, spawnList, existingDict);
				},
				killTask));
	});
var $elm$time$Time$onSelfMsg = F3(
	function (router, interval, state) {
		var _v0 = A2($elm$core$Dict$get, interval, state.bL);
		if (_v0.$ === 1) {
			return $elm$core$Task$succeed(state);
		} else {
			var taggers = _v0.a;
			var tellTaggers = function (time) {
				return $elm$core$Task$sequence(
					A2(
						$elm$core$List$map,
						function (tagger) {
							return A2(
								$elm$core$Platform$sendToApp,
								router,
								tagger(time));
						},
						taggers));
			};
			return A2(
				$elm$core$Task$andThen,
				function (_v1) {
					return $elm$core$Task$succeed(state);
				},
				A2($elm$core$Task$andThen, tellTaggers, $elm$time$Time$now));
		}
	});
var $elm$time$Time$subMap = F2(
	function (f, _v0) {
		var interval = _v0.a;
		var tagger = _v0.b;
		return A2(
			$elm$time$Time$Every,
			interval,
			A2($elm$core$Basics$composeL, f, tagger));
	});
_Platform_effectManagers['Time'] = _Platform_createManager($elm$time$Time$init, $elm$time$Time$onEffects, $elm$time$Time$onSelfMsg, 0, $elm$time$Time$subMap);
var $elm$time$Time$subscription = _Platform_leaf('Time');
var $elm$time$Time$every = F2(
	function (interval, tagger) {
		return $elm$time$Time$subscription(
			A2($elm$time$Time$Every, interval, tagger));
	});
var $author$project$Main$DeviceFound = function (a) {
	return {$: 8, a: a};
};
var $author$project$Main$ScanUpdated = function (a) {
	return {$: 7, a: a};
};
var $author$project$Main$StateLoaded = function (a) {
	return {$: 24, a: a};
};
var $author$project$Main$deviceFound = _Platform_incomingPort('deviceFound', $elm$json$Json$Decode$value);
var $author$project$Main$scanUpdated = _Platform_incomingPort('scanUpdated', $elm$json$Json$Decode$value);
var $author$project$Main$stateLoaded = _Platform_incomingPort('stateLoaded', $elm$json$Json$Decode$value);
var $author$project$Main$DataReceived = function (a) {
	return {$: 23, a: a};
};
var $author$project$Main$TradeUpdated = function (a) {
	return {$: 22, a: a};
};
var $author$project$Main$dataReceived = _Platform_incomingPort('dataReceived', $elm$json$Json$Decode$value);
var $author$project$Main$tradeUpdated = _Platform_incomingPort('tradeUpdated', $elm$json$Json$Decode$value);
var $author$project$Main$BattlePrepared = function (a) {
	return {$: 34, a: a};
};
var $author$project$Main$BattleResolved = function (a) {
	return {$: 36, a: a};
};
var $author$project$Main$battlePrepared = _Platform_incomingPort('battlePrepared', $elm$json$Json$Decode$value);
var $author$project$Main$battleResolved = _Platform_incomingPort('battleResolved', $elm$json$Json$Decode$value);
var $author$project$Main$ConnectionUpdated = function (a) {
	return {$: 11, a: a};
};
var $author$project$Main$connectionUpdated = _Platform_incomingPort('connectionUpdated', $elm$json$Json$Decode$value);
var $author$project$Main$AdvertisingUpdated = function (a) {
	return {$: 15, a: a};
};
var $author$project$Main$BattleWriteUpdated = function (a) {
	return {$: 37, a: a};
};
var $author$project$Main$advertisingUpdated = _Platform_incomingPort('advertisingUpdated', $elm$json$Json$Decode$value);
var $author$project$Main$battleWriteUpdated = _Platform_incomingPort('battleWriteUpdated', $elm$json$Json$Decode$value);
var $author$project$Main$BattleRevealChecked = function (a) {
	return {$: 35, a: a};
};
var $author$project$Main$battleRevealChecked = _Platform_incomingPort('battleRevealChecked', $elm$json$Json$Decode$value);
var $author$project$Main$subscriptions = function (_v0) {
	return $elm$core$Platform$Sub$batch(
		_List_fromArray(
			[
				A2($elm$time$Time$every, 1000, $author$project$Main$Tick),
				$author$project$Main$deviceFound($author$project$Main$DeviceFound),
				$author$project$Main$connectionUpdated($author$project$Main$ConnectionUpdated),
				$author$project$Main$advertisingUpdated($author$project$Main$AdvertisingUpdated),
				$author$project$Main$tradeUpdated($author$project$Main$TradeUpdated),
				$author$project$Main$dataReceived($author$project$Main$DataReceived),
				$author$project$Main$scanUpdated($author$project$Main$ScanUpdated),
				$author$project$Main$stateLoaded($author$project$Main$StateLoaded),
				$author$project$Main$battlePrepared($author$project$Main$BattlePrepared),
				$author$project$Main$battleRevealChecked($author$project$Main$BattleRevealChecked),
				$author$project$Main$battleResolved($author$project$Main$BattleResolved),
				$author$project$Main$battleWriteUpdated($author$project$Main$BattleWriteUpdated)
			]));
};
var $author$project$Main$main = $elm$browser$Browser$element(
	{bX: $author$project$Main$init, bZ: $author$project$Main$view, b3: $author$project$Main$update, ca: $author$project$Main$subscriptions});
_Platform_export({'Main':{'init':$author$project$Main$main($elm$json$Json$Decode$value)(0)}});}(this));