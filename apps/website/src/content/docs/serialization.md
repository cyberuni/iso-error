---
title: What crosses the wire
description: What the serializer sends, what comes back, and where it fails.
---

## What is sent

The default serializer sends `name`, `message`, `cause` and every own enumerable property of the error. It leaves out `stack`.

`name` in the text is the name of the error's class. A `name` you assigned yourself is replaced by it.

```ts
import { IsoError } from 'iso-error'

const error = new Error('not found')
error.name = 'NotFoundError'

console.log(IsoError.serialize(error)) // => '{"name":"Error","message":"not found"}'
```

Fields that a library attached to the error are sent too, including any secrets in them.
Before you send an error to a client, remove them or use a [plugin](/iso-error/reference/#isoerroraddplugin).

```ts
import { IsoError } from 'iso-error'

const error = Object.assign(new Error('request failed'), {
	config: { headers: { authorization: 'Bearer secret' } }
})

console.log(IsoError.serialize(error)) // => '{"config":{"headers":{"authorization":"Bearer secret"}},"name":"Error","message":"request failed"}'
```

Values follow the rules of `JSON.stringify`, so some change and some disappear.

```ts
import { IsoError } from 'iso-error'

const error = IsoError.create({ message: 'x', at: new Date(0), seen: new Map([[1, 2]]), skip: undefined })

console.log(IsoError.serialize(error)) // => '{"name":"IsoError","at":"1970-01-01T00:00:00.000Z","seen":{},"message":"x"}'

IsoError.serialize(IsoError.create({ message: 'x', id: 1n })) // => throws TypeError
```

### An object used twice is sent once

To avoid circular JSON, the serializer writes each object only the first time it meets it.
A second reference is dropped, even when there is no cycle. In an array it becomes `null`.

```ts
import { IsoError } from 'iso-error'

const user = { id: 1 }

console.log(IsoError.serialize(IsoError.create({ message: 'x', from: user, to: user }))) // => '{"name":"IsoError","from":{"id":1},"message":"x"}'
console.log(IsoError.serialize(IsoError.create({ message: 'x', users: [user, user] }))) // => '{"name":"IsoError","users":[{"id":1},null],"message":"x"}'
```

## What comes back

| `name` in the text | Result |
| --- | --- |
| `Error` | a plain `Error` |
| `AggregateError` | an `AggregateError` |
| anything else | an `IsoError` with that `name` |

A plugin can return something else. Built-in subclasses are not restored.

```ts
import { IsoError } from 'iso-error'

const received = IsoError.deserialize(IsoError.serialize(new TypeError('not a number')))

console.log(received.name) // => 'TypeError'
console.log(received instanceof TypeError) // => false
console.log(received instanceof IsoError) // => true
```

Because the name is read from the class, an error you received and serialize again is sent as `IsoError`.

```ts
import { IsoError } from 'iso-error'

const received = IsoError.deserialize(IsoError.serialize(new TypeError('not a number')))

console.log(IsoError.serialize(received)) // => '{"name":"IsoError","message":"not a number"}'
```

Every field of the text is copied onto the error. Treat an error built from a source you do not trust as untrusted data.

A payload of `null` makes `deserialize` throw a `TypeError`.

## Causes

A chain of `Error` causes is sent and rebuilt at any depth.

Pass only an `Error` as a `cause`. A string cause is sent as a string, but comes back as an `IsoError` with no message and one property per character.

```ts
import { IsoError } from 'iso-error'

const text = IsoError.serialize(new Error('failed', { cause: 'boom' }))

console.log(text) // => '{"name":"Error","message":"failed","cause":"boom"}'
console.log(Object.entries(IsoError.deserialize(text).cause as object)) // => [ [ '0', 'b' ], [ '1', 'o' ], [ '2', 'o' ], [ '3', 'm' ], [ 'name', 'IsoError' ], [ 'cause', undefined ] ]
```

A falsy cause given to `IsoError`, such as `0` or `''`, is dropped.

An error that is its own cause cannot be serialized.

```ts
import { IsoError } from 'iso-error'

const error = new IsoError('loop')
error.cause = error

IsoError.serialize(error) // => throws RangeError
```

## AggregateError

The errors inside an `AggregateError` are sent, but come back as plain objects, not as `Error` instances.

```ts
import { IsoError } from 'iso-error'

const text = IsoError.serialize(new AggregateError([new Error('a')], 'two failed'))
const received = IsoError.deserialize<AggregateError>(text)

console.log(received instanceof AggregateError) // => true
console.log(received.errors) // => [ { name: 'Error', message: 'a' } ]
```

A `cause` passed to the `AggregateError` constructor is not sent.

```ts
import { IsoError } from 'iso-error'

console.log(IsoError.serialize(new AggregateError([], 'two failed', { cause: new Error('b') }))) // => '{"name":"AggregateError","message":"two failed","errors":[]}'
```

Serializing throws when an error inside an `AggregateError` has a `cause`, or is itself an `AggregateError`.

```ts
import { IsoError } from 'iso-error'

const inner = new Error('a', { cause: new Error('b') })

IsoError.serialize(new AggregateError([inner], 'failed')) // => throws TypeError
```
