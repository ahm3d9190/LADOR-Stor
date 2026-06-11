import React from 'react';
import CollectionClient from './CollectionClient';

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<any> {
  const { slug } = await params;
  const categoryNames: { [key: string]: { ar: string; en: string } } = {
    'mens-watches': { ar: 'ساعات رجالية فاخرة', en: "Men's Luxury Watches" },
    'womens-watches': { ar: 'ساعات نسائية أنيقة', en: "Women's Elegant Watches" },
    'womens-accessories': { ar: 'إكسسوارات نسائية راقية', en: "Women's Fine Accessories" },
    'luxury-collection': { ar: 'تشكيلة لادور الخاصة', en: "LADOR Signature Collection" },
  };

  const name = categoryNames[slug] ? categoryNames[slug].ar : 'تشكيلة لادور';
  
  return {
    title: name,
    description: `اكتشف ${name} في متجر لادور للفخامة. أفضل الماركات وأرقى التصاميم.`,
  };
}

export default async function CollectionPage({ params }: PageProps) {
  const { slug } = await params;
  return <CollectionClient slug={slug} />;
}
