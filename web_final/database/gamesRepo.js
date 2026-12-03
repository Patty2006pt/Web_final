import db from './db.js';
import { GAMES } from '../src/data/games.js';

export function seedGamesIfEmpty() {
  const insert = db.prepare(`
    INSERT OR IGNORE INTO games (
      id, title, tagline, description,
      price_thb, discount_percent, is_free,
      cover_image, screenshots_json, categories_json,
      tags_json, platforms_json,
      review_score, review_percent, review_count,
      release_date, developer,
      featured, special_offer, offer_label, offer_ends_in,
      is_upcoming, tabs_json, specs_json, sort_order
    ) VALUES (
      @id, @title, @tagline, @description,
      @price_thb, @discount_percent, @is_free,
      @cover_image, @screenshots_json, @categories_json,
      @tags_json, @platforms_json,
      @review_score, @review_percent, @review_count,
      @release_date, @developer,
      @featured, @special_offer, @offer_label, @offer_ends_in,
      @is_upcoming, @tabs_json, @specs_json, @sort_order
    )
  `);

  const insertAll = db.transaction((gamesList) => {
    gamesList.forEach((game, index) => {
      insert.run({
        id: game.id,
        title: game.title,
        tagline: game.tagline,
        description: game.description,
        price_thb: game.priceTHB ?? 0,
        discount_percent: game.discountPercent ?? 0,
        is_free: game.isFree ? 1 : 0,
        cover_image: game.coverImage,
        screenshots_json: JSON.stringify(game.screenshots || []),
        categories_json: JSON.stringify(game.categories || []),
        tags_json: JSON.stringify(game.tags || []),
        platforms_json: JSON.stringify(game.platforms || []),
        review_score: game.reviewScore || '',
        review_percent: game.reviewPercent ?? 0,
        review_count: game.reviewCount || '0',
        release_date: game.releaseDate || '',
        developer: game.developer || '',
        featured: game.featured ? 1 : 0,
        special_offer: game.specialOffer ? 1 : 0,
        offer_label: game.offerLabel || null,
        offer_ends_in: game.offerEndsIn || null,
        is_upcoming: game.isUpcoming ? 1 : 0,
        tabs_json: JSON.stringify(game.tabs || []),
        specs_json: JSON.stringify(game.specs || {}),
        sort_order: index,
      });
    });
  });

  insertAll(GAMES);
}

export function rowToGame(row) {
  return {
    id: row.id,
    title: row.title,
    tagline: row.tagline,
    description: row.description,
    priceTHB: row.price_thb,
    discountPercent: row.discount_percent,
    isFree: Boolean(row.is_free),
    coverImage: row.cover_image,
    screenshots: JSON.parse(row.screenshots_json || '[]'),
    categories: JSON.parse(row.categories_json || '[]'),
    tags: JSON.parse(row.tags_json || '[]'),
    platforms: JSON.parse(row.platforms_json || '[]'),
    reviewScore: row.review_score,
    reviewPercent: row.review_percent,
    reviewCount: row.review_count,
    releaseDate: row.release_date,
    developer: row.developer,
    featured: Boolean(row.featured),
    specialOffer: Boolean(row.special_offer),
    ...(row.offer_label ? { offerLabel: row.offer_label } : {}),
    ...(row.offer_ends_in ? { offerEndsIn: row.offer_ends_in } : {}),
    ...(row.is_upcoming ? { isUpcoming: true } : {}),
    tabs: JSON.parse(row.tabs_json || '[]'),
    specs: JSON.parse(row.specs_json || '{}'),
  };
}
