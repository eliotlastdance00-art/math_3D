/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** Where the AI tutor's server is; with none, the site has no tutor. */
  readonly VITE_TUTOR_URL?: string;
}
