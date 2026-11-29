/**
 * Universal Asset URL Resolver
 * Ensures images and public assets load properly on both custom domains (Hostinger / notutorr.com)
 * and GitHub Pages subpaths (/Notutorr-software-website/).
 */
export const getAssetUrl = (assetPath: string): string => {
  if (!assetPath) return '';
  if (assetPath.startsWith('http://') || assetPath.startsWith('https://')) {
    return assetPath;
  }

  const clean = assetPath.replace(/^\/+/, '');

  if (typeof window !== 'undefined') {
    const isGitHubPages = window.location.hostname.includes('github.io') || 
                          window.location.pathname.startsWith('/Notutorr-software-website');
    if (isGitHubPages) {
      return `/Notutorr-software-website/${clean}`;
    }
  }

  return `/${clean}`;
};
