# Project Highways: Package Format

The term "Index file" may be used by this doc. It refers to the package's main manifest file, usually `index.json`, or `package.json`(the file name is neat, but reserved by Node.js. But for now, don't use[sad-face]). Both are permitted (yeah...). The index file must use the type `project_highways.package`.

You may see several different ways of defining stuff in this doc, such as `import: { ... }`, `imports: [ { ... } ]`, and more. No, they are not required. You can have one of them, many of them or none at all. Do note, that conflicts between them lead to an error, that could be, for example, a duplicate identifier in the singular definition and the plural definition.

The format is lenient about omitted data. It is not lenient about conflicts.

A specific file cannot be referenced twice (that's an error). Use content definitions, not arbitrary file paths.

### Something about IDs

A canonical, absolute ID looks something like this: `a.b.c.d`, where `a` is the namespace, `b` is the package, `c` is a category, and `d` is an item (or another category).
If you use `a`, if it exists locally, it takes precendence over a global item (usually a namespace) `a`. This is lexical ID scoping.

### Referencing IDs

ID resolution is elaborate. These conditions must be fulfilled for a successful resolution:
- The ID is matched to a valid item, local scope scanned first, then up until higher scopes.
  - If nothing is found with the ID, the resolution **fails.**
- The item referred to by the ID matches exactly *one* of the types required by the field.
  - If the ID points to more than one item, and at least two of the items both match the required types. This creates a conflict, and one distinct item cannot be resolved safely.
- The item is accessible by the field.
  - If the field does not have permission to access the item, the resolution fails.

If all these conditions are true, the resolution completes and the field receives an object reference (eventually, provided that nothing downstream fails).

Prefixing your identifier with `:` forces resolution from global scope, e.g. `:some_dev.pack.cat.itm`, provided you have access.

### External resolution

This is where stuff gets good. Everything inside a package is private to other packages by default. This is why we have import definitions and export definitions.

#### Importing

An import definition uses the type `project_highways.import`.

```json
{
  "type": "project_highways.import",
  "id": "imports",
  "import": {
    "sourceId": "otherdev.package.category.item",
    "targetId": "some_other_item"
  },
  "imports": [
    {
      ...
    }
  ]
}
```

For `import` here, we are importing exactly one item. `imports` can be an array of source-target ID pairs OR a record of target-source entries (`target_id: source_id`).

Import source IDs are not required to be global, but as long as there are no local conflicts, `:` as a prefix needn't be used.

#### Exporting

Export definitions use the `project_highways.export` type.

```json
{
  "type": "project_highways.export",
  "id": "exports",
  "export": {
    "sourceId": "local_garbage",
    "targetId": "fancy_name"
  },
  "exports": {
    "fancy_name": "local_garbage"
  }
}
```

Here there are duplicate exports. Don't do this! You can export the same item twice (or more), as long as the export target names differ.

IDs are mostly optional, ***except*** for the index/package definition! Omitting an ID definition leaves the specific part anonymous, which may be a good thing depending on the context. Anyway, it means that specific item cannot be accessed by other items except by file path reference where supported.

`*` is a wildcard. Its behavior is not yet defined, but we're excited to make it work. It would make exporting a large amount of items very concise. Of course, this only works for resolution, not definition, and only where a range (or bunch) of IDs are supported inline/specifically.

### Defining IDs

In `index.json`, the ID field (of a `project_highways.package`-typed definition) is always absolute. It would not make sense for it to be package-local, as there is no concrete package yet at the time of resolution. Nor should it be placed under a namespace, as `author` is not a reliable identifier; it is not enforced. You can still use the `:`-prefix for a package ID, but it is redundant.
All files referenced by the index file implicitly belong in the scope of the root of the package, e.g. `project_highways.hwy_sprites`. You cannot define an ID outside of the current package in a file referenced by the index file, the dominant definer of the package.

#### ID generation

ID resolution is relative to the ID of the definition (file) that references the file path.

Picture this:
```
index.json
a.json
b/
  c.json
```

If `index.json` defines a package ID `a.b`, and includes `a.json`, and it defines its ID as `a`, its ID becomes `a.b.a`. If then `a.b.a` references file `b/c.json`, but that file defines its ID as `c`, its ID becomes `a.b.a.c`. The directory name has nothing to do with ID definition, only the reference chain.

### Package Format Reign

An elaborate package format exists. Each definition file (JSON) should define a namespaced ID to a type it follows. It is validated according to that type.
- `project_highways.base` Is the base type all definition types derive from. The only thing it requires is a type field, which even then, is optional. If the type field is omitted, a definition is still considered as of the base type.
- `project_highways.package` defines a package. It features something along these lines:
```json
{
  "type": "project_highways.package",
  "id": "my_namespace.my_package",
  "author": "Samsoft",
  "name": "my_namespace.my_package.lang.name",
  "description": "my_namespace.my_package.lang.description",
  "version": "1.0.0",
  "content": {},
  "contentFilePath": "content.json",
  "contentFilePaths": []
}
```

The format is still a work-in-progress. More information and the ongoing project itself can be found <a href="https://github.com/sundkvistdev/Project-Highways/">here</a>.

Any namespaced ID can be both a so-called "directory" or literally anything else. That means it can be a category/group as well as an image or a font. Fields don't care if the ID points to several objects, all of different types, as long as there are no conflicts, such as where a field would allow both an image or a font, but the provided ID refers to both. In such a conflict, the package loading fails.

### Aliases (deprecated, will not be implemented)

~~This is why you can use aliases, whether in the index file (fields `alias`, `aliases`)~~

Use imports. See above somewhere.

```json
{
  "type": "project_highways:alias",
  "id": "project_highways:my_package.aliases",
  "alias": {
    "sourceId": "project_highways:my_package.test_id",
    "targetId": "project_highways:my_package.content.item0",
    "targetType": "project_highways:content",
    "targetRequirements": {
      "contentType": "text/javascript"
    }
  }
}
```

`aliases` requires an array of such objects (or an empty array).

^^^ Deprecated information. Do not use.

The field `content` can define content inline without requiring a specialized file. If a specialized file is still preferred, it must be of type `project_highways.content`. One or more content files are supported. If only one content file exists, use `contentFilePath` field, and supply it with a path relative to the current definition. Optionally, use `contentFilePaths` with an array of length 1, with the first item being the only needed path. If many content files are used, supply several paths in the array.
**Note:** If there are conflicting IDs specified for content, there is an error. This can happen, for example, when the same ID is used in the index file and a specialized content file, or if there are two duplicate items within the same content record.
Below the code block, you can find more details.

```json
{
  "type": "project_highways.content",
  "id": "project_highways.my_package.content",
  "content": {
    "project_highways.my_package.content.item0": {
      "contentType": "text/javascript",
      "contentFilePath": "myScript.js",
      "contentSize": 123,
      "contentChecksum": "...",
      "enforceContentChecksum": true
    }
  }
}
```

By using the package category ID `ns.p.content`, you can store all content under the same content listing. 
Your `content` field's value (within the index file or a specialized content file) can be a record or an array. If you use a record, the key must be the target ID of the content, usually always namespaced. You can still add an `id` field to the content object if you feel it necessary, but it must match the key. If an array is used, the ID field is strongly recommended, otherwise the element is useless.
`contentType` specifies the content's MIME type. It can be omitted at the cost of reduced usability and/or discoverability.
`contentSize` is in bytes, while `contentChecksum` uses CRC32. Both are optional, but recommended.
`enforceContentChecksum` defines whether the engine validates the content files against the checksum. If the checksums differ, the package loading will be aborted.

`project_highways.translation` is used for defining translation keys.

Temporarily, we'll define a type for fonts; `project_highways.experimental_font`.
This is not a request for you to create a valid font.
```json
{
  "type": "project_highways.experimental_font",
  "typeVersion": 1,
  "id": "project_highways.highway_font.font",
  "atlasListFilePath": "atlas_list.json",
  "uvListFilePath": "uv_list.json"
}
```

`typeVersion` is required for all definitions using an experimental type, derived from `project_highways.experimental_base`.

Note, that even though the examples use an indentation scheme of two spaces, official Samsoft/Project-Highways JSON def.s should use tabs for indentation.