const TOOL_CATEGORIES = ['tool reviews', 'tool review', 'tools', 'tool comparison', 'best tools'];

export const isToolArticle = (article) => TOOL_CATEGORIES.includes(article.category.toLowerCase());
