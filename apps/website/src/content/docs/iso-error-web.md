---
title: iso-error-web
description: Error classes for HTTP statuses, and a plugin that restores them.
---

A class for each of 49 HTTP redirect and error statuses from 300 to 511, built on [`ModuleError`](/iso-error/reference/#moduleerror),
with a plugin so that the receiver gets the same class back.

```sh
npm install iso-error iso-error-web
```

The package ships ES module and CommonJS builds and declares Node.js 20 or later.

## HttpError and its subclasses

```text
new HttpError(status: number, message: string, options?: IsoError.Options)
new NotFound(message: string, options?: IsoError.Options)   // and so on, one class per status
```

Each error has `status`, `message` and `module`, which is `'iso-error-web/http'`.

```ts
import { HttpError, NotFound } from 'iso-error-web'

const error = new NotFound('no such user')

console.log(error.status) // => 404
console.log(error.name) // => 'NotFound'
console.log(error.module) // => 'iso-error-web/http'
console.log(error instanceof HttpError) // => true
```

## createHttpError

```text
createHttpError(status: number, message: string, options?: IsoError.Options): HttpError
```

Returns the class for the status. A status without a class gives a plain `HttpError`.

```ts
import { createHttpError } from 'iso-error-web'

console.log(createHttpError(409, 'already saved').name) // => 'Conflict'
console.log(createHttpError(499, 'client left').name) // => 'HttpError'
```

## HttpStatus and HttpStatusText

`HttpStatus` is an enum from the class name to the number. `HttpStatusText` maps the number to the reason phrase.

```ts
import { HttpStatus, HttpStatusText } from 'iso-error-web'

console.log(HttpStatus.TooManyRequests) // => 429
console.log(HttpStatus[429]) // => 'TooManyRequests'
console.log(HttpStatusText[429]) // => 'Too Many Requests'
```

## webPlugin

```text
webPlugin: IsoErrorPlugin   // also the default export
```

Register it on both sides.

```ts
import { IsoError } from 'iso-error'
import { NotFound, webPlugin } from 'iso-error-web'

IsoError.addPlugin(webPlugin)

const text = IsoError.serialize(new NotFound('no such user', { cause: new Error('empty result') }))

console.log(text) // => '{"name":"NotFound","module":"iso-error-web/http","status":404,"message":"no such user"}'
console.log(IsoError.deserialize(text) instanceof NotFound) // => true
```

The plugin has limits:

- It sends only `name`, `module`, `status` and `message`. As the example shows, the cause and any field you added are not sent.
- It chooses the class by `name` alone. Any error named `NotFound`, `Conflict` and so on comes back as the web class, even if your code defined it.
- A plain `HttpError`, or your own subclass of a web class, comes back as an `IsoError`. It keeps `status` but fails `instanceof HttpError`.

```ts
import { IsoError } from 'iso-error'
import { createHttpError, HttpError, webPlugin } from 'iso-error-web'

IsoError.addPlugin(webPlugin)

const received = IsoError.deserialize<HttpError>(IsoError.serialize(createHttpError(499, 'client left')))

console.log(received instanceof HttpError) // => false
console.log(received.status) // => 499
```
