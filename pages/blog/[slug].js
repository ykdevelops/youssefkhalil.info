import React from 'react';
import { FaFilePdf } from 'react-icons/fa';
import ArticleAudio from '../../components/ArticleAudio';
import Head from 'next/head';
import Link from 'next/link';
import Image from 'next/image';
import { getPostBySlug, getAllSlugs } from '../../lib/blogPosts';
import pageStyles from '../../styles/BlogPage.module.css';
import styles from '../../styles/BlogPost.module.css';

export async function getStaticPaths() {
  const slugs = getAllSlugs();
  const paths = slugs.map((slug) => ({ params: { slug } }));
  return { paths, fallback: false };
}

export async function getStaticProps({ params }) {
  const post = getPostBySlug(params.slug);
  if (!post) return { notFound: true };
  return { props: { post } };
}

function renderInlineContent(content) {
  if (typeof content === 'string') return content;

  return content.map((segment, index) => {
    if (segment.type === 'strong') {
      return <strong key={index}>{segment.text}</strong>;
    }

    if (segment.type === 'code') {
      return (
        <code key={index} className={styles.inlineCode}>
          {segment.text}
        </code>
      );
    }

    if (segment.type === 'emphasis') {
      return <em key={index}>{segment.text}</em>;
    }

    return <React.Fragment key={index}>{segment.text}</React.Fragment>;
  });
}

function ArticleLink({ block }) {
  return (
    <a className={pageStyles.blogPageNavLink} href={block.href} download={block.download}>
      {block.download && block.href.endsWith('.pdf') && (
        <FaFilePdf aria-hidden="true" size={20} style={{ flexShrink: 0, marginRight: 4 }} />
      )}
      <span>{block.content}</span>
    </a>
  );
}

export default function BlogPost({ post }) {
  const pdf = post.body.find(block => block.type === 'link' && block.download && block.href.endsWith('.pdf'));
  return (
    <>
      <Head>
        <title>{`${post.title} — Youssef Khalil`}</title>
        <meta name="description" content={post.excerpt} />
        <link rel="canonical" href={`https://youssefkhalil.info/blog/${post.slug}`} />
        <meta property="og:title" content={post.title} />
        <meta property="og:description" content={post.excerpt} />
        <meta property="og:image" content={post.thumb} />
      </Head>
      <main id="main" tabIndex={-1} className={pageStyles.blogPage}>
        <article className={`${pageStyles.blogPageInner} ${styles.article}`}>
          <nav className={pageStyles.blogPageNav} aria-label="Breadcrumb">
            <Link href="/blog" className={pageStyles.blogPageNavLink}>
              ← All posts
            </Link>
            <span style={{ color: 'var(--color-text-muted)', margin: '0 0.5rem' }}>·</span>
            <Link href="/" className={pageStyles.blogPageNavLink}>
              Home
            </Link>
          </nav>

          <div className={styles.readingPanel}>
            <header className={styles.header}>
              {post.showHero !== false && (
                <Image
                  src={post.thumb}
                  alt=""
                  width={800}
                  height={450}
                  className={styles.heroImage}
                />
              )}
              <div className={styles.articleMeta}>
                <span className={styles.category}>{post.category || 'Blog'}</span>
                <span aria-hidden="true">•</span>
                <time dateTime={post.dateTime}>{post.date}</time>
                {post.readTime && (
                  <>
                    <span aria-hidden="true">•</span>
                    <span>{post.readTime}</span>
                  </>
                )}
              </div>
              <h1 className={styles.title}>{post.title}</h1>
              {post.tags?.length > 0 && (
                <div className={styles.tags}>
                  {post.tags.map((tag) => (
                    <span key={tag} className={styles.tag}>
                      #{tag}
                    </span>
                  ))}
                </div>
              )}
              <p className={styles.dek}>{post.excerpt}</p>
              {pdf && (
                <div style={{ marginTop: '1.25rem' }}>
                  <ArticleLink block={pdf} />
                </div>
              )}
              {!post.introduction && (
                <div style={{ containerType: 'inline-size' }}>
                  <ArticleAudio key={post.slug} post={post} />
                </div>
              )}
            </header>

            <div className={styles.body}>
              {post.introduction && (
                <>
                  {post.introduction.map((block, i) => (
                    <p key={i} className={styles.paragraph}>{renderInlineContent(block.content)}</p>
                  ))}
                  <div style={{ containerType: 'inline-size' }}>
                    <ArticleAudio key={post.slug} post={post} />
                  </div>
                </>
              )}
              {post.body.map((block, i) => {
                switch (block.type) {
                case 'heading':
                  return (
                    <h2 key={i} className={styles.heading}>
                      {block.content}
                    </h2>
                  );
                case 'subheading':
                  return (
                    <h3 key={i} className={styles.subheading}>
                      {block.content}
                    </h3>
                  );
                case 'list':
                  return (
                    <ul key={i} className={styles.list}>
                      {block.items.map((item, itemIndex) => (
                        <li key={`${i}-${itemIndex}`} className={styles.listItem}>
                          {item}
                        </li>
                      ))}
                    </ul>
                  );
                case 'flow':
                  return (
                    <div
                      key={i}
                      className={`${styles.flow} ${block.vertical ? styles.flowVertical : ''}`}
                      aria-label={block.items.join(' to ')}
                    >
                      {block.items.map((item, itemIndex) => (
                        <React.Fragment key={item}>
                          <span className={styles.flowItem}>{item}</span>
                          {itemIndex < block.items.length - 1 && (
                            <span className={styles.flowArrow} aria-hidden="true">
                              →
                            </span>
                          )}
                        </React.Fragment>
                      ))}
                    </div>
                  );
                case 'link':
                  return (
                    <p key={i} className={styles.paragraph}>
                      <ArticleLink block={block} />
                    </p>
                  );
                case 'table':
                  return (
                    <div key={i} className={styles.tableWrap}>
                      <table className={styles.comparison}>
                        <thead>
                          <tr>{block.headers.map(label => <th key={label} scope="col">{label}</th>)}</tr>
                        </thead>
                        <tbody>
                          {block.rows.map(([label, ...cells]) => (
                            <tr key={label}>
                              <th scope="row">{label}</th>
                              {cells.map(cell => <td key={cell}>{cell}</td>)}
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  );
                case 'divider':
                  return <hr key={i} className={styles.divider} />;
                case 'paragraph':
                default:
                  return (
                    <p key={i} className={styles.paragraph}>
                      {renderInlineContent(block.content)}
                    </p>
                  );
                }
              })}
            </div>
          </div>

          <nav className={styles.footerLinks} aria-label="Post navigation">
            <Link href="/blog" className={pageStyles.blogPageNavLink}>
              ← All posts
            </Link>
            <Link href="/" className={pageStyles.blogPageNavLink}>
              ← Home
            </Link>
            {post.narrationCredit && (
              <a href="https://elevenlabs.io" style={{ marginInlineStart: 'auto', color: 'var(--color-text-muted)', fontSize: '.8rem' }}>
                Audio by ElevenLabs
              </a>
            )}
          </nav>
        </article>
      </main>
    </>
  );
}
