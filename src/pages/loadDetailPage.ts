import type { ComponentType } from 'react';

let page: ComponentType | undefined;

/** Fetches the effect page's code; the gallery calls it early so opening an effect does not wait. */
export const loadDetailPage = () =>
  import('./DemoDetailPage').then((module) => {
    page = module.default;
    return module;
  });

/** The page if it is already here. Rendering it directly skips React.lazy, which holds back its reveal by up to 0.3s. */
export const getDetailPage = () => page;
