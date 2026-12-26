---
title: API reference
description: The classes and functions iso-error exports.
---

The package exports `IsoError`, `ModuleError`, `SerializableConverter`, `isAggregateError` and the type `IsoErrorPlugin`.

## IsoError

```text
new IsoError(message?: string, options?: {
  cause?: Error
  ssf?: Function
})
```

An `Error` subclass. `name` is the name of the class, `cause` is the error that led to this one,
and `ssf` (stack start function) removes that function and the calls inside it from the stack trace.

```ts
import { IsoError } from 'iso-error'

class TimeoutError extends IsoError {}
const error = new TimeoutError('no reply', { cause: new Error('socket closed') })

console.log(error.name) // => 'TimeoutError'
console.log(error instanceof IsoError) // => true
console.log(error.cause?.message) // => 'socket closed'

function assertReady(): never {
	throw new IsoError('not ready', { ssf: assertReady })
}

try {
	assertReady()
} catch (e) {
	console.log((e as IsoError).stack?.includes('assertReady')) // => false
}
```

`name` comes from the class name, so a minifier that renames classes changes it.
A `cause` that is an `Error` gets its `name` written as an own property, so that the name is serialized.

## ModuleError

```text
new ModuleError(module: string, message?: string, options?: IsoError.Options)
```

An `IsoError` with a `module` property that says which package the error comes from.

```ts
import { ModuleError } from 'iso-error'

class DbError extends ModuleError {
	constructor(message: string) {
		super('my-db', message)
	}
}

const error = new DbError('connection lost')

console.log(error.module) // => 'my-db'
console.log(error.trace()) // => 'DbError(my-db): connection lost'
```

## IsoError.create

```text
IsoError.create<P extends { message: string; cause?: Error }>(props: P):
  IsoError & the other properties of P
```

Returns an `IsoError` that carries extra fields, without declaring a class.

```ts
import { IsoError } from 'iso-error'

const error = IsoError.create({ message: 'no such user', userId: '42' })

console.log(error.userId) // => '42'
console.log(error.name) // => 'IsoError'
```

## IsoError.serialize

```text
IsoError.serialize(err: Error): string
IsoError.stringify(err: Error): string   // the same
err.toString(): string                   // the same, on an IsoError
```

Returns the error as JSON text.

```ts
import { IsoError } from 'iso-error'

const error = IsoError.create({ message: 'bad input', field: 'email' })

console.log(IsoError.serialize(error)) // => '{"name":"IsoError","field":"email","message":"bad input"}'
console.log(IsoError.stringify(error)) // => '{"name":"IsoError","field":"email","message":"bad input"}'
console.log(String(error)) // => '{"name":"IsoError","field":"email","message":"bad input"}'
```

Because `toString` returns JSON, logging `String(error)` or `` `${error}` `` prints JSON, not `name: message`.

## IsoError.deserialize

```text
IsoError.deserialize<E = IsoError.ErrorWithCause>(text: string): E
IsoError.parse<E = IsoError.ErrorWithCause>(text: string): E   // the same
```

Builds an error from the JSON text. The stack trace starts at the line that called it.
It returns the error. It does not throw it.

```ts
import { IsoError } from 'iso-error'

const text = '{"name":"TimeoutError","message":"no reply","retryAfter":5}'
const error = IsoError.deserialize<IsoError & { retryAfter: number }>(text)

console.log(error.name) // => 'TimeoutError'
console.log(error instanceof IsoError) // => true
console.log(error.retryAfter) // => 5
console.log(IsoError.parse(text).message) // => 'no reply'

IsoError.deserialize('<html>') // => throws SyntaxError
```

The type argument is a promise, not a check: nothing verifies that the payload has those fields.
Read [what comes back](/iso-error/serialization/#what-comes-back) for the class of each result.

## IsoError.toSerializable

```text
IsoError.toSerializable(err: Error): Record<string | number, any>
```

The object form of `serialize`, for when something else writes the JSON.

```ts
import { IsoError } from 'iso-error'

console.log(IsoError.toSerializable(new RangeError('out of range'))) // => { name: 'RangeError', message: 'out of range' }
```

## IsoError.fromSerializable

```text
IsoError.fromSerializable<E = IsoError.ErrorWithCause>(json: Record<string | number, any>): E
```

The object form of `deserialize`, for when the payload is already parsed.

```ts
import { IsoError } from 'iso-error'

const error = IsoError.fromSerializable({ name: 'IsoError', message: 'no reply' })

console.log(error instanceof IsoError) // => true
console.log(error.message) // => 'no reply'
```

## IsoError.trace

```text
IsoError.trace(err: Error): string
err.trace(): string   // on an IsoError
```

Returns one `name: message` line per error, with each cause indented under the error it caused.
The errors of an `AggregateError` are listed the same way.

```ts
import { IsoError } from 'iso-error'

const error = new IsoError('cannot start', {
	cause: new AggregateError([new Error('port taken'), new Error('no config')], 'two failures')
})

console.log(error.trace()) // => 'IsoError: cannot start\n  AggregateError: two failures\n    Error: port taken\n    Error: no config'
console.log(IsoError.trace(new Error('a', { cause: 'b' }))) // => 'Error: a\n  b'
```

The `(module)` part of a `ModuleError` line appears only while the error is a `ModuleError` instance.
A deserialized one keeps its `module` property but is printed without it.

An error that is its own cause makes `trace` throw a `RangeError`.

## IsoError.addPlugin

```text
type IsoErrorPlugin = {
  toSerializable(err: Error): Record<string | number, any> | undefined
  fromSerializable(json: Record<string | number, any>): Error | undefined
}

IsoError.addPlugin(plugin: IsoErrorPlugin): void
```

A plugin changes how some errors are sent and rebuilt. Return `undefined` to leave an error to the other plugins and the default.
The plugin added last is asked first. Plugins are global, and there is no function to remove one.

```ts
import { IsoError } from 'iso-error'

class QuotaError extends IsoError {
	constructor(public limit: number) {
		super(`limit of ${limit} reached`)
	}
}

IsoError.addPlugin({
	toSerializable: (err) => (err instanceof QuotaError ? { name: 'QuotaError', limit: err.limit } : undefined),
	fromSerializable: (json) => (json['name'] === 'QuotaError' ? new QuotaError(json['limit']) : undefined)
})

const text = IsoError.serialize(new QuotaError(10))

console.log(text) // => '{"name":"QuotaError","limit":10}'
console.log(IsoError.deserialize(text) instanceof QuotaError) // => true
```

On the way out, a plugin sees only the error you pass in, not its causes.
On the way in, it is asked about the error and about each cause.

## SerializableConverter

```text
new SerializableConverter()
converter.addPlugin(plugin: IsoErrorPlugin): void
converter.toSerializable(err: Error): Record<string | number, any>
converter.fromSerializable<E = IsoError.ErrorWithCause>(
  json: Record<string | number, any>,
  options?: { ssf: Function }
): E
```

The serializer behind the static methods, which use `IsoError.converter`.
Create your own to keep plugins apart from the global ones, or to use a format other than JSON.

```ts
import { SerializableConverter } from 'iso-error'

const converter = new SerializableConverter()
converter.addPlugin({
	toSerializable: (err) => ({ name: err.name, message: 'hidden' }),
	fromSerializable: () => undefined
})

const sent = converter.toSerializable(new Error('token abc is invalid'))

console.log(sent) // => { name: 'Error', message: 'hidden' }
console.log(converter.fromSerializable(sent).message) // => 'hidden'
```

## isAggregateError

```text
isAggregateError(error: unknown): error is Error & { errors: Error[] }
```

Returns `true` for an `Error` that has an `errors` array. It does not require an `AggregateError`, and does not check what the array holds.

```ts
import { isAggregateError } from 'iso-error'

console.log(isAggregateError(new AggregateError([]))) // => true
console.log(isAggregateError(Object.assign(new Error('x'), { errors: ['a'] }))) // => true
console.log(isAggregateError({ errors: [] })) // => false
```
