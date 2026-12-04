import React, { createContext, useContext, useState, useEffect } from 'react';
import {
  TRANSLATIONS,
  CATEGORY_TRANSLATIONS_TE,
  PRODUCT_TRANSLATIONS_TE,
  TESTIMONIAL_TRANSLATIONS_TE
} from '../i18n/translations';

const LanguageContext = createContext();

const getInitialLanguage = () => {
  try {
    const saved = localStorage.getItem('anu_foods_lang');
    return saved === 'TE' ? 'TE' : 'EN';
  } catch {
    return 'EN';
  }
};

export const LanguageProvider = ({ children }) => {
  const [language, setLanguageState] = useState(getInitialLanguage);

  useEffect(() => {
    try {
      localStorage.setItem('anu_foods_lang', language);
    } catch {
      // Ignore storage failures in restricted contexts
    }
    document.documentElement.lang = language === 'TE' ? 'te' : 'en';
  }, [language]);

  const setLanguage = (code) => {
    setLanguageState(code === 'TE' ? 'TE' : 'EN');
  };

  const t = (path) => {
    const parts = path.split('.');
    let node = TRANSLATIONS[language];
    for (const part of parts) {
      node = node?.[part];
    }
    if (node !== undefined) return node;

    let fallback = TRANSLATIONS.EN;
    for (const part of parts) {
      fallback = fallback?.[part];
    }
    return fallback ?? path;
  };

  const getLocalizedProduct = (product) => {
    if (!product || language !== 'TE') return product;
    const te = PRODUCT_TRANSLATIONS_TE[product.id];
    if (!te) return product;
    return {
      ...product,
      name: te.name || product.name,
      shortDescription: te.shortDescription || product.shortDescription,
      description: te.description || product.description,
      ingredients: te.ingredients || product.ingredients,
      storageInstructions: te.storageInstructions || product.storageInstructions,
      storageInfo: te.storageInstructions || product.storageInfo,
      shippingInfo: te.shippingInfo || product.shippingInfo
    };
  };

  const getLocalizedCategory = (category) => {
    if (!category || language !== 'TE') return category;
    const te = CATEGORY_TRANSLATIONS_TE[category.id];
    if (!te) return category;
    return {
      ...category,
      name: te.name || category.name,
      description: te.description || category.description
    };
  };

  const getLocalizedTestimonial = (review) => {
    if (!review || language !== 'TE') return review;
    const te = TESTIMONIAL_TRANSLATIONS_TE[review.id];
    if (!te) return review;
    return {
      ...review,
      ...te
    };
  };

  return (
    <LanguageContext.Provider
      value={{
        language,
        setLanguage,
        t,
        getLocalizedProduct,
        getLocalizedCategory,
        getLocalizedTestimonial
      }}
    >
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => useContext(LanguageContext);
