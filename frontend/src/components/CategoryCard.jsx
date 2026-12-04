import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

const CategoryCard = ({ category }) => {
  const { getLocalizedCategory, t } = useLanguage();
  const localizedCategory = getLocalizedCategory(category);

  return (
    <div className="category-card">
      <div className="category-icon">{localizedCategory.icon}</div>
      <h3 className="category-title">{localizedCategory.name}</h3>
      <p className="category-desc">{localizedCategory.description}</p>
      <Link
        to={`/shop?category=${localizedCategory.id}`}
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: '6px',
          color: 'var(--chili-red)',
          fontWeight: 700,
          fontSize: '0.94rem'
        }}
      >
        {t('common.explorePickles')} <ArrowRight size={16} />
      </Link>
    </div>
  );
};

export default CategoryCard;
