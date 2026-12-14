const TRANSLATION_KEY_BRAND = Symbol("Translation Key Brand");

/**
 * A translation key (e.g. `project_highways:lang.hello_world`),
 * referring to a valid, defined translation text,
 * or a quick label in English, which is rendered directly when
 * the string isn't recognized as a valid language key.
 */
export type TranslationKey = string & {
	readonly [TRANSLATION_KEY_BRAND]?: never;
}

export function asTranslationKey(s: string): TranslationKey {
	return s as TranslationKey;
}

const VERSION_STRING_BRAND = Symbol("Version String Brand");

/**
 * A version string in the format
 * `major.minor.patch`.
 */
export type VersionString = string & {
	readonly [VERSION_STRING_BRAND]?: never;
}

export function asVersionString(s: string): VersionString {
	return s as VersionString;
}

export interface BaseDefinition {
	type?: "project_highways.base" | (string & {});
}

export interface PackageDefinition extends BaseDefinition {
	type: "project_highways.package",
	/**
	 * The namespaced ID of the package.
	 * An ID is required for all definitions of type `project_highways:*` not of type `project_highways:base`.
	 */
	id: string;
	/**
	 * Author, either human-readable or abstract.
	 */
	author: string;
	/**
	 * The name of the package.
	 */
	name: TranslationKey;
	/**
	 * The description of the package.
	 */
	description: TranslationKey;
	/**
	 * The version of the package.
	 */
	version: VersionString;
}

export type FallbackTranslation = | {
	kind: "translationId"
	translationId: string;
} | {
	kind: "languageKey";
	languageKey: string;
};

export interface TranslationDefinition extends BaseDefinition {
	type: "project_highways.translation",
	/**
	 * The namespaced ID of the translation.
	 * All translation keys defined by this
	 * translation definition live under this ID.
	 */
	id: string;
	/**
	 * The key of the translation language according
	 * to IETF BCP 47.
	 *
	 * Ex: `en-US`, `en-GB`, `zh-Hans-CN`
	 */
	languageKey: string;
	fallbackTranslation?: FallbackTranslation | FallbackTranslation[];
	/**
	 * The translations as a record.
	 */
	translations?: { [translationKey: string]: string };
	/**
	 * The file containing the translations
	 * as an object as its root element.
	 */
	translationFilePath?: string;
}

export interface ExperimentalBaseDefinition extends BaseDefinition {
	type: "project_highways.experimental_base",
	/**
	 * The integral version of the experimental definition type.
	 */
	typeVersion: number;
}

export type Definition =
	| BaseDefinition
	| PackageDefinition
	| TranslationDefinition;
