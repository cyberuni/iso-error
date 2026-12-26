---
title: iso-error-google-cloud-api
description: An iso-error plugin that sends Google Cloud API errors as google.rpc.Status.
---

A plugin that sends a [`google-cloud-api`](/iso-error/google-cloud-api/) error as `{ "error": <google.rpc.Status> }`
and turns that shape back into the error class for its code.

```sh
npm install iso-error iso-error-google-cloud-api
```

The package is ES module only and declares Node.js `^20.19.0 || >=22.12.0`.
It re-exports all of `google-cloud-api`: import the error classes from here, so that `instanceof` compares against the same copy.

## googleCloudApiPlugin

```text
googleCloudApiPlugin: IsoErrorPlugin   // also the default export
```

Register it on both sides.

```ts
import { IsoError } from 'iso-error'
import { googleCloudApiPlugin, PermissionDenied } from 'iso-error-google-cloud-api'

IsoError.addPlugin(googleCloudApiPlugin)

const text = IsoError.serialize(
	new PermissionDenied({ message: 'read only', cause: new Error('role is viewer') })
)

console.log(JSON.parse(text).error.status) // => 'PERMISSION_DENIED'
const [info] = JSON.parse(text).error.details

console.log(info.message) // => 'PermissionDenied: read only'
console.log(info.causes) // => [ { message: 'Error: role is viewer' } ]

const received = IsoError.deserialize(text)

console.log(received instanceof PermissionDenied) // => true
console.log(received.cause) // => undefined
```

The `DebugInfo` detail, which holds the stack trace, is removed. The names and messages of the causes are sent in `CauseInfo`, so do not put secrets in them.

The limits:

- The cause comes back only inside `details`, not as `cause`.
- The class is chosen by `code`. Your own subclass comes back as the built-in class for its code.
- `Unimplemented` has code 11, so it comes back as `OutOfRange`.
- An error you received and serialize again carries a second `CauseInfo` detail.
- The plugin acts on the error you serialize, not on its causes.
- A payload of `{ "error": null }` makes `deserialize` throw a `TypeError`.

```ts
import { IsoError } from 'iso-error'
import { googleCloudApiPlugin, Unimplemented } from 'iso-error-google-cloud-api'

IsoError.addPlugin(googleCloudApiPlugin)

const error = new Unimplemented({ details: [{ '@type': 'google-cloud-api/MethodInfo', method_name: 'export' }] })

console.log(IsoError.deserialize(IsoError.serialize(error)).name) // => 'OutOfRange'
```
