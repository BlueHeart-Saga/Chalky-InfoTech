// Base API configuration

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "https://mediahub-backend-docker-hgh6hzgacraqbhb2.southindia-01.azurewebsites.net";
const COMPANY_ID = process.env.NEXT_PUBLIC_COMPANY_ID || "CK-666713";

const API_PREFIX = "/api";

const globalServerCache = new Map<string, { data: any; timestamp: number }>();
const globalPendingRequests = new Map<string, Promise<any>>();
const SERVER_CACHE_TTL = 60 * 1000; // 60 seconds in-memory cache for prompt publishing updates

// Node.js Server Keep-Alive Heartbeat (Pings Azure backend every 4 mins to prevent cold start / sleep)
if (typeof window === "undefined") {
  const KEEPALIVE_INTERVAL = 4 * 60 * 1000;
  const pingBackend = () => {
    fetch(`${API_BASE_URL.replace(/\/$/, "")}${API_PREFIX}/public/${COMPANY_ID}/sections`, {
      cache: "no-store",
    }).catch(() => {});
  };

  if (!(global as any).__backendKeepAliveTimer) {
    (global as any).__backendKeepAliveTimer = setInterval(pingBackend, KEEPALIVE_INTERVAL);
    pingBackend();
  }
}

export function isPublishedPost(item: any): boolean {
  if (!item) return false;
  if (item.is_deleted === true) return false;
  const status = (item.status || "published").toLowerCase();
  if (status === "deleted" || status === "archived" || status === "draft") {
    return false;
  }
  return true;
}

class ApiService {
  private baseUrl: string;
  private companyId: string;
  private cache: Map<string, { data: any; timestamp: number }>;
  private pendingRequests: Map<string, Promise<any>>;

  constructor() {
    const isClient = typeof window !== "undefined";
    this.baseUrl = isClient ? "/api/insights-proxy" : API_BASE_URL.replace(/\/$/, "");
    this.companyId = COMPANY_ID;
    this.cache = new Map();
    this.pendingRequests = new Map();
  }

  getImageUrl(fileId?: string): string {
    if (!fileId) return "";
    if (fileId.startsWith("http://") || fileId.startsWith("https://")) return fileId;
    return `/api/insights-proxy/api/images/${fileId}`;
  }

  getDocumentUrl(fileId?: string, fallbackUrl?: string): string {
    if (fileId) {
      if (fileId.startsWith("http://") || fileId.startsWith("https://")) return fileId;
      return `/api/insights-proxy/api/documents/${fileId}`;
    }
    return fallbackUrl || "";
  }

  // Helper for API calls with automatic retry & timeout resilience (Azure cold start protection)
  async fetchApi(endpoint: string, options: any = {}) {
    const url = `${this.baseUrl}${API_PREFIX}${endpoint}`;
    const cacheKey = `${url}:${options.method || "GET"}:${JSON.stringify(options.body || "")}`;
    const isClient = typeof window !== "undefined";

    if (isClient) {
      // 1. Check in-memory global cache (1 min TTL) on client
      const cachedItem = globalServerCache.get(cacheKey);
      if (cachedItem && Date.now() - cachedItem.timestamp < SERVER_CACHE_TTL) {
        return cachedItem.data;
      }

      // 2. Check instance cache (1 min TTL) on client
      const instCache = this.cache.get(cacheKey);
      if (instCache && Date.now() - instCache.timestamp < SERVER_CACHE_TTL) {
        return instCache.data;
      }
    }

    // 3. Dedupe in-flight requests
    if (globalPendingRequests.has(cacheKey)) {
      return globalPendingRequests.get(cacheKey);
    }
    if (this.pendingRequests.has(cacheKey)) {
      return this.pendingRequests.get(cacheKey);
    }

    const executeFetch = async (retries = 2, delayMs = 600): Promise<any> => {
      for (let attempt = 0; attempt <= retries; attempt++) {
        try {
          const controller = new AbortController();
          const timeoutId = setTimeout(() => controller.abort(), 12000); // 12-second timeout

          const response = await fetch(url, {
            ...options,
            signal: controller.signal,
            headers: {
              "Content-Type": "application/json",
              ...options.headers,
            },
            next: { revalidate: 60 }
          });

          clearTimeout(timeoutId);

          if (!response.ok) {
            if ((response.status >= 500 || response.status === 429) && attempt < retries) {
              await new Promise(r => setTimeout(r, delayMs * (attempt + 1)));
              continue;
            }
            const errorData = await response.json().catch(() => ({}));
            throw new Error(errorData.detail || `API error: ${response.status}`);
          }

          const data = await response.json();
          if (isClient) {
            const cacheEntry = { data, timestamp: Date.now() };
            globalServerCache.set(cacheKey, cacheEntry);
            this.cache.set(cacheKey, cacheEntry);
          }
          return data;
        } catch (err: any) {
          if (attempt < retries && err.name !== 'AbortError') {
            await new Promise(r => setTimeout(r, delayMs * (attempt + 1)));
            continue;
          }
          if (options.throwError) throw err;
          return null;
        }
      }
      return null;
    };

    const requestPromise = executeFetch().finally(() => {
      globalPendingRequests.delete(cacheKey);
      this.pendingRequests.delete(cacheKey);
    });

    globalPendingRequests.set(cacheKey, requestPromise);
    this.pendingRequests.set(cacheKey, requestPromise);

    return requestPromise;
  }

  // Public endpoints (no auth required)
  async getSections() {
    return this.fetchApi(`/public/${this.companyId}/sections`);
  }

  async getCategories(sectionSlug: string) {
    return this.fetchApi(
      `/public/${this.companyId}/categories?section_slug=${sectionSlug}`,
    );
  }

  async getContent(params: any = {}) {
    const queryParams = new URLSearchParams({
      skip: (params.skip || 0).toString(),
      limit: (params.limit || 20).toString(),
      ...(params.section_slug && { section_slug: params.section_slug }),
      ...(params.category_slug && { category_slug: params.category_slug }),
    }).toString();

    return this.fetchApi(`/public/${this.companyId}/content?${queryParams}`);
  }

  async getContentById(contentId: string) {
    return this.fetchApi(`/public/content/${contentId}`);
  }

  async registerLike(postId: string): Promise<{ success: boolean; liked?: boolean; likes?: number }> {
    const url = `${this.baseUrl}${API_PREFIX}/public/content/${postId}/like`;
    try {
      const res = await fetch(url, {
        method: "POST"
      });
      if (res.ok) {
        const data = await res.json().catch(() => ({}));
        return {
          success: true,
          liked: data.liked,
          likes: typeof data.likes === "number" ? data.likes : undefined
        };
      }
      return { success: false };
    } catch {
      return { success: false };
    }
  }

  // Get all content in a category with pagination
  async getAllContentByCategory(sectionSlug: string, categorySlug: string, limit = 50) {
    let allItems: any[] = [];
    let skip = 0;
    const pageSize = 20;

    while (true) {
      const response = await this.getContent({
        section_slug: sectionSlug,
        category_slug: categorySlug,
        skip,
        limit: pageSize,
      });

      if (!response || !response.items || response.items.length === 0) {
        break;
      }

      const validItems = response.items.filter(isPublishedPost);
      allItems = [...allItems, ...validItems];

      if (response.items.length < pageSize || allItems.length >= limit) {
        break;
      }

      skip += pageSize;
    }

    return allItems.slice(0, limit);
  }

  // Get complete site structure with sections, categories, and posts
  async getFullSiteStructure() {
    try {
      const sectionsRes = await this.getSections();

      if (!sectionsRes || !sectionsRes.sections) {
        return [];
      }
      const sections = sectionsRes.sections || [];

      const result = await Promise.all(
        sections.map(async (section: any) => {
          try {
            const categoriesRes = await this.getCategories(section.slug);
            if (!categoriesRes) {
              return {
                ...section,
                categories: [],
              };
            }
            const categories = categoriesRes.categories || [];

            const categoryData = await Promise.all(
              categories.map(async (category: any) => {
                try {
                  const contentRes = await this.getContent({
                    section_slug: section.slug,
                    category_slug: category.slug,
                    limit: 10,
                  });

                  if (!contentRes) {
                    return {
                      ...category,
                      section_slug: section.slug,
                      posts: [],
                    };
                  }

                  const validItems = (contentRes.items || []).filter(isPublishedPost);
                  const posts = validItems.map((item: any) =>
                    this.transformContent(item, section, category),
                  );

                  return {
                    ...category,
                    section_slug: section.slug,
                    posts,
                  };
                } catch {
                  return {
                    ...category,
                    section_slug: section.slug,
                    posts: [],
                  };
                }
              }),
            );

            return {
              ...section,
              categories: categoryData,
            };
          } catch {
            return {
              ...section,
              categories: [],
            };
          }
        }),
      );

      return result;
    } catch (err) {
      console.error("Error fetching site structure:", err);
      return [];
    }
  }

  // Get all posts across all categories in single or paginated fast queries (max limit per backend query is 50).
  // Omit limit (or pass <= 0 / Infinity) to fetch all published posts without a cap.
  async getAllPosts(limit?: number) {
    try {
      const hasLimit = typeof limit === "number" && Number.isFinite(limit) && limit > 0;
      let allPosts: any[] = [];
      let skip = 0;
      const MAX_PAGE_SIZE = 50;

      while (!hasLimit || allPosts.length < limit) {
        const fetchLimit = hasLimit
          ? Math.min(limit - allPosts.length, MAX_PAGE_SIZE)
          : MAX_PAGE_SIZE;
        const response = await this.getContent({ skip, limit: fetchLimit });
        if (!response || !response.items || response.items.length === 0) {
          break;
        }

        const validItems = response.items.filter(isPublishedPost);
        const posts = validItems.map((item: any) => this.transformContent(item));
        allPosts = [...allPosts, ...posts];

        if (response.items.length < fetchLimit || !response.has_more) {
          break;
        }

        skip += response.items.length;
      }

      const sorted = allPosts.sort(
        (a: any, b: any) => new Date(b.date).getTime() - new Date(a.date).getTime()
      );
      return hasLimit ? sorted.slice(0, limit) : sorted;
    } catch (err) {
      console.error("Error fetching all posts:", err);
      return [];
    }
  }

  // Get posts for a specific section in a single or paginated fast query (max limit per backend query is 50).
  // Omit limit (or pass <= 0 / Infinity) to fetch all published posts in the section without a cap.
  async getSectionPosts(sectionSlug: string, limit?: number) {
    try {
      const hasLimit = typeof limit === "number" && Number.isFinite(limit) && limit > 0;
      let allPosts: any[] = [];
      let skip = 0;
      const MAX_PAGE_SIZE = 50;

      while (!hasLimit || allPosts.length < limit) {
        const fetchLimit = hasLimit
          ? Math.min(limit - allPosts.length, MAX_PAGE_SIZE)
          : MAX_PAGE_SIZE;
        const response = await this.getContent({ section_slug: sectionSlug, skip, limit: fetchLimit });
        if (!response || !response.items || response.items.length === 0) {
          break;
        }

        const validItems = response.items.filter(isPublishedPost);
        const posts = validItems.map((item: any) =>
          this.transformContent(item, { slug: sectionSlug })
        );
        allPosts = [...allPosts, ...posts];

        if (response.items.length < fetchLimit || !response.has_more) {
          break;
        }

        skip += response.items.length;
      }

      const sorted = allPosts.sort(
        (a: any, b: any) => new Date(b.date).getTime() - new Date(a.date).getTime()
      );
      return hasLimit ? sorted.slice(0, limit) : sorted;
    } catch (err) {
      console.error(`Error fetching section posts for ${sectionSlug}:`, err);
      return [];
    }
  }

  // Transform backend content to match frontend expected format
  transformContent(backendContent: any, section: any = null, category: any = null) {
    const renderedContent = this.renderBlocks(backendContent.blocks);
    const words = (renderedContent || "").trim().split(/\s+/).filter(Boolean).length;
    
    // Accurate read time computation
    let computedReadTime = 4;
    if (backendContent.stats?.read_time && typeof backendContent.stats.read_time === "number" && backendContent.stats.read_time > 0) {
      computedReadTime = backendContent.stats.read_time;
    } else if (words > 0) {
      computedReadTime = Math.max(1, Math.ceil(words / 200));
    } else if (backendContent.subtitle) {
      const subWords = backendContent.subtitle.trim().split(/\s+/).filter(Boolean).length;
      computedReadTime = Math.max(2, Math.ceil(subWords / 25));
    }

    let formattedDate = "";
    try {
      const dateVal = backendContent.published_at || backendContent.created_at;
      const d = new Date(dateVal);
      if (dateVal && !isNaN(d.getTime())) {
        formattedDate = d.toISOString().split("T")[0];
      } else {
        formattedDate = "2026-01-01";
      }
    } catch (e) {
      formattedDate = "2026-01-01";
    }

    const resolvedSectionName = section?.name || backendContent.section?.name || backendContent.section_name || "Insights";
    const resolvedSectionSlug = section?.slug || backendContent.section?.slug || backendContent.section_slug || "insights";
    const resolvedCategoryName = category?.name || backendContent.category?.name || backendContent.category_name || "Blogs";
    const resolvedCategorySlug = category?.slug || backendContent.category?.slug || backendContent.category_slug || "blogs";

    return {
      id: backendContent.id,
      title: backendContent.title,
      section: {
        name: resolvedSectionName,
        slug: resolvedSectionSlug,
      },
      category: {
        name: resolvedCategoryName,
        slug: resolvedCategorySlug,
      },
      excerpt: backendContent.subtitle || this.extractExcerpt(backendContent.blocks),
      image: backendContent.cover_image_id
        ? this.getImageUrl(backendContent.cover_image_id)
        : null,
      content: renderedContent,
      date: formattedDate,
      author: backendContent.author?.name || "Chalky Infotech Team",
      readTime: computedReadTime,
      tags: backendContent.tags || [],
      views: backendContent.stats?.views || 0,
      likes: backendContent.like_count ?? backendContent.stats?.likes ?? 0,
      comments: backendContent.stats?.comments || 0,
      featured: backendContent.settings?.is_featured || false,
      rawBlocks: backendContent.blocks || [],
    };
  }

  extractExcerpt(blocks: any[]) {
    if (!blocks || blocks.length === 0) return "";
    const textBlock = blocks.find((b: any) =>
      ["text", "heading", "subheading"].includes(b.type),
    );

    if (textBlock?.data?.value) {
      const text = textBlock.data.value.replace(/[#*`]/g, "").trim();
      return text.length > 150 ? text.substring(0, 150) + "..." : text;
    }

    return "Read more about this topic...";
  }

  renderBlocks(blocks: any[]) {
    if (!blocks || blocks.length === 0) return "";

    return blocks
      .map((block: any) => {
        switch (block.type) {
          case "heading":
            return `# ${block.data.value}`;
          case "subheading":
            return `## ${block.data.value}`;
          case "text":
            return block.data.value;
          case "quote":
            return `> ${block.data.value}`;
          case "list":
          case "bullet-list":
            return block.data.items?.map((item: string) => `- ${item}`).join("\n");
          case "numbered-list":
            return block.data.items
              ?.map((item: string, i: number) => `${i + 1}. ${item}`)
              .join("\n");
          case "image":
            return `![${block.data.alt || "image"}](${this.getImageUrl(block.data.file_id)})`;
          case "video":
          case "embed":
            return block.data.url;
          case "document": {
            const docUrl = this.getDocumentUrl(block.data.file_id, block.data.url);
            return `[📁 Download ${block.data.title || "Document"}](${docUrl})`;
          }
          default:
            return "";
        }
      })
      .join("\n\n");
  }
}

export const api = new ApiService();
export default api;

