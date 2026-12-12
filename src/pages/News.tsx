import React, { useState } from 'react';
import MainLayout from '@/components/layout/MainLayout';
import PageHero from '@/components/layout/PageHero';
import NewsList from '@/components/news/NewsList';

const News = () => {
  const [query, setQuery] = useState('');

  return (
    <MainLayout>
      <div className="w-full max-w-full space-y-5 overflow-x-hidden">
        <PageHero
          art="/art/news.svg"
          eyebrow="What's happening"
          kana="ニュース"
          title="Startup news from every corner of India."
          description="Funding rounds, launches and policy changes, with the context founders actually need."
          search={{ value: query, onChange: setQuery, placeholder: 'Search news, companies, tags' }}
        />
        <NewsList query={query} />
      </div>
    </MainLayout>
  );
};

export default News;
