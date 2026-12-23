/*
 * ExploreDiscountsSection.jsx — Health category spotlight cards.
 */
import { Link } from 'react-router-dom';
import diabetesImage from '../../assets/images/health-concerns/spotlight_diabetes_care.png';
import stomachImage from '../../assets/images/health-concerns/spotlight_stomach_gut.png';
import respiratoryImage from '../../assets/images/health-concerns/spotlight_respiratory_care.png';
import boneJointsImage from '../../assets/images/health-concerns/spotlight_bone_joints.png';

const HEALTH_CATEGORY_SPOTLIGHTS = [
  {
    id: 'diabetes',
    title: 'Diabetes Care',
    description: 'Glucometers, sugar-free supplements & daily essentials',
    image: diabetesImage,
    imagePosition: '62% 35%',
    link: '/medicines?category=diabetes',
  },
  {
    id: 'stomach-gut',
    title: 'Stomach & Gut',
    description: 'Probiotics, digestive enzymes, antacids & gut wellness',
    image: stomachImage,
    imagePosition: '60% 35%',
    link: '/medicines?category=digestive',
  },
  {
    id: 'respiratory',
    title: 'Respiratory Care',
    description: 'Inhalers, nebulizers, pulse oximeters & cough support',
    image: respiratoryImage,
    imagePosition: '64% 35%',
    link: '/medicines?category=respiratory',
  },
  {
    id: 'bone-joints',
    title: 'Bone & Joints',
    description: 'Calcium, joint support & bone supplements',
    image: boneJointsImage,
    imagePosition: '65% 35%',
    link: '/medicines?category=ortho',
  },
];

export default function ExploreDiscountsSection() {
  return (
    <section
      className="mx-auto max-w-7xl px-4 py-4 sm:px-6 lg:px-8"
      aria-label="Health category spotlights"
    >
      <div className="mb-4 flex items-center justify-between sm:mb-5">
        <div>
          <h2 className="font-[var(--font-heading)] text-xl font-black text-gray-900 sm:text-2xl">
            Shop by Health Concern
          </h2>
          <p className="text-xs text-gray-500 sm:text-sm">
            Browse verified medicines and supportive healthcare devices by medical need
          </p>
        </div>
        <Link
          to="/medicines"
          className="flex items-center gap-1 text-xs font-bold text-[var(--color-primary)] hover:underline sm:text-sm"
        >
          <span>View All Categories</span>
        </Link>
      </div>
      <div className="grid grid-cols-1 gap-4 sm:gap-5 md:grid-cols-2">
        {HEALTH_CATEGORY_SPOTLIGHTS.map((category) => (
          <article
            key={category.id}
            className="group relative isolate h-[300px] overflow-hidden rounded-2xl bg-gray-100 shadow-sm"
          >
            <img
              src={category.image}
              alt=""
              className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
              style={{ objectPosition: category.imagePosition }}
              loading="lazy"
            />
            <div className="absolute inset-x-0 bottom-0 h-3/5 bg-gradient-to-t from-black/45 via-black/15 to-transparent" aria-hidden="true" />
            <div className="relative flex h-full flex-col justify-end p-4 text-white sm:p-5">
              <h3 className="font-[var(--font-heading)] text-lg font-extrabold uppercase leading-tight text-white sm:text-xl">
                {category.title}
              </h3>
              <div className="mt-2 flex items-center justify-between gap-3">
                <p className="min-w-0 flex-1 text-[11px] font-medium leading-relaxed text-white sm:text-xs">
                  {category.description}
                </p>
                <Link
                  to={category.link}
                  aria-label={`Explore ${category.title} category`}
                  className="shrink-0 whitespace-nowrap text-xs font-bold text-white transition-opacity hover:opacity-80 sm:text-sm"
                >
                  Explore Category
                </Link>
              </div>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
