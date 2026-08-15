import React, { useCallback, useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import {
  ArrowUpRight,
  Bot,
  Clapperboard,
  Cpu,
  Film,
  Home,
  Layers3,
  Mail,
  MapPin,
  MessageCircle,
  Play,
  Sparkles,
  UserRound,
  Wand2,
} from 'lucide-react';
import './styles.css';

const asset = (name) => `${import.meta.env.BASE_URL}assets/${name}`;

const projects = [
  {
    title: '动画短片视觉生成',
    tag: 'Anime Short Film',
    image: asset('anime-short.png'),
    summary: '以角色一致性、场景气氛和镜头节奏为核心，完成从图像生成到动态化镜头的短片视觉制作。',
    meta: ['Midjourney', 'SD WebUI', 'ComfyUI'],
  },
  {
    title: '仿真人短片镜头设计',
    tag: 'Realistic Narrative',
    image: asset('realistic-short.png'),
    summary: '围绕剧本需求拆解人物、场景和动作，优化提示词并统一画面质感，支撑 AI 短剧镜头交付。',
    meta: ['AI Video Tools', 'Prompt Design', 'Shot Iteration'],
  },
  {
    title: '自制广告短片流程',
    tag: 'Commercial AI Video',
    image: asset('ad-process.png'),
    summary: '将产品设定、分镜画面、素材生成和视频制作串联为可复用流程，提升内容产出效率。',
    meta: ['Storyboard', 'AIGC Workflow', 'Post Process'],
  },
];

const strengths = [
  {
    icon: Wand2,
    title: 'AI 视觉生成',
    text: '熟练使用 Midjourney、Banana、RunningHub、Updream 等商用 AI 创作工具，能快速建立画面方向。',
  },
  {
    icon: Cpu,
    title: '开源工作流搭建',
    text: '掌握 SD WebUI 与 ComfyUI 的部署、节点工作流和模型组合，能为不同项目定制生成链路。',
  },
  {
    icon: Film,
    title: 'AI 视频全流程',
    text: '覆盖剧本拆解、提示词优化、角色一致性、图片动态化和镜头交付，兼顾技术执行与内容表达。',
  },
  {
    icon: Layers3,
    title: '空间与设计基础',
    text: '环境艺术设计背景，熟悉 PS、CAD、SketchUp、3Dmax、Lumion，具备构图、空间和审美判断。',
  },
];

const stats = [
  ['1 年', '跨 AI 视频与设计实战经验'],
  ['3 类', '动画、仿真人、广告短片方向'],
  ['15w+', '家装设计阶段月均业绩参考'],
  ['Top 20%', '环境艺术设计专业排名'],
];

const SCRATCH_RADIUS = 20;
const scratchImages = [
  asset('anime-short.png'),
  asset('realistic-short.png'),
  asset('ad-process.png'),
  asset('workflow-01.png'),
  asset('workflow-02.png'),
];

function getRandomScratchImages() {
  const baseIndex = Math.floor(Math.random() * scratchImages.length);
  const coverOffset = 1 + Math.floor(Math.random() * (scratchImages.length - 1));
  const coverIndex = (baseIndex + coverOffset) % scratchImages.length;
  return { baseImage: scratchImages[baseIndex], coverImage: scratchImages[coverIndex] };
}

function drawImageCover(context, image, width, height) {
  const scale = Math.max(width / image.naturalWidth, height / image.naturalHeight);
  const drawWidth = image.naturalWidth * scale;
  const drawHeight = image.naturalHeight * scale;
  context.drawImage(image, (width - drawWidth) / 2, (height - drawHeight) / 2, drawWidth, drawHeight);
}

function ScratchReveal() {
  const canvasRef = useRef(null);
  const coverImageRef = useRef(null);
  const isScratchingRef = useRef(false);
  const lastPointRef = useRef(null);
  const [{ baseImage, coverImage }] = useState(getRandomScratchImages);

  const drawCover = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const { width, height } = canvas.getBoundingClientRect();
    if (!width || !height) return;
    const pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(width * pixelRatio);
    canvas.height = Math.round(height * pixelRatio);
    const context = canvas.getContext('2d');
    context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
    context.globalCompositeOperation = 'source-over';
    context.clearRect(0, 0, width, height);
    context.fillStyle = '#11171f';
    context.fillRect(0, 0, width, height);
    const image = coverImageRef.current;
    if (image?.complete && image.naturalWidth) drawImageCover(context, image, width, height);
  }, []);

  const stopScratch = useCallback(() => {
    if (!isScratchingRef.current) return;
    isScratchingRef.current = false;
    lastPointRef.current = null;
    requestAnimationFrame(drawCover);
  }, [drawCover]);

  const eraseTo = useCallback((clientX, clientY) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const point = { x: clientX - rect.left, y: clientY - rect.top };
    const context = canvas.getContext('2d');
    context.save();
    context.globalCompositeOperation = 'destination-out';
    context.lineWidth = SCRATCH_RADIUS * 2;
    context.lineCap = 'round';
    context.lineJoin = 'round';
    if (lastPointRef.current) {
      context.beginPath();
      context.moveTo(lastPointRef.current.x, lastPointRef.current.y);
      context.lineTo(point.x, point.y);
      context.stroke();
    } else {
      context.beginPath();
      context.arc(point.x, point.y, SCRATCH_RADIUS, 0, Math.PI * 2);
      context.fill();
    }
    context.restore();
    lastPointRef.current = point;
  }, []);

  const startScratch = useCallback((clientX, clientY) => {
    isScratchingRef.current = true;
    lastPointRef.current = null;
    eraseTo(clientX, clientY);
  }, [eraseTo]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const image = new Image();
    coverImageRef.current = image;
    image.onload = drawCover;
    image.src = coverImage;
    drawCover();
    const resizeObserver = new ResizeObserver(drawCover);
    resizeObserver.observe(canvas);
    window.addEventListener('mouseup', stopScratch);
    window.addEventListener('touchend', stopScratch);
    window.addEventListener('touchcancel', stopScratch);
    return () => {
      image.onload = null;
      resizeObserver.disconnect();
      window.removeEventListener('mouseup', stopScratch);
      window.removeEventListener('touchend', stopScratch);
      window.removeEventListener('touchcancel', stopScratch);
    };
  }, [coverImage, drawCover, stopScratch]);

  return (
    <div className="scratch-reveal">
      <img className="scratch-reveal__base" src={baseImage} alt="随机 AI 视频作品视觉" draggable="false" />
      <canvas
        ref={canvasRef}
        className="scratch-reveal__canvas"
        aria-label="刮开查看另一张 AI 视频作品图片"
        onMouseDown={(event) => {
          if (event.button !== 0) return;
          event.preventDefault();
          startScratch(event.clientX, event.clientY);
        }}
        onMouseMove={(event) => {
          if (isScratchingRef.current) eraseTo(event.clientX, event.clientY);
        }}
        onMouseUp={stopScratch}
        onMouseLeave={stopScratch}
        onTouchStart={(event) => {
          event.preventDefault();
          const touch = event.touches[0];
          if (touch) startScratch(touch.clientX, touch.clientY);
        }}
        onTouchMove={(event) => {
          event.preventDefault();
          if (!isScratchingRef.current) return;
          const touch = event.touches[0];
          if (touch) eraseTo(touch.clientX, touch.clientY);
        }}
        onTouchEnd={stopScratch}
        onTouchCancel={stopScratch}
      />
    </div>
  );
}

function useMediaQuery(query) {
  const [matches, setMatches] = useState(() => window.matchMedia(query).matches);
  useEffect(() => {
    const mediaQuery = window.matchMedia(query);
    const updateMatch = () => setMatches(mediaQuery.matches);
    updateMatch();
    mediaQuery.addEventListener('change', updateMatch);
    return () => mediaQuery.removeEventListener('change', updateMatch);
  }, [query]);
  return matches;
}

function App() {
  const isMobile = useMediaQuery('(max-width: 720px)');
  return (
    <main className="site-shell">
      <section className="hero" id="home">
        {isMobile ? (
          <img className="hero-video hero-poster" src={asset('realistic-short.png')} alt="" />
        ) : (
          <video className="hero-video" src={asset('hero-loop.mp4')} autoPlay muted loop playsInline preload="metadata" poster={asset('realistic-short.png')} />
        )}
        <div className="hero-scrim" />
        <nav className="nav" aria-label="主导航">
          <a className="brand" href="#home"><span className="brand-mark">YXK</span><span>AI Video Designer</span></a>
          <div className="nav-links"><a href="#profile">经历</a><a href="#projects">项目</a><a href="#strengths">优势</a><a href="#contact">联系</a></div>
          <a className="nav-contact" href="#contact"><Mail size={18} /><span>联系合作</span></a>
        </nav>
        <nav className="mobile-nav" aria-label="移动端导航">
          <a href="#home"><Home size={19} /><span>首页</span></a>
          <a href="#profile"><UserRound size={19} /><span>经历</span></a>
          <a href="#projects"><Clapperboard size={19} /><span>项目</span></a>
          <a href="#contact"><Mail size={19} /><span>联系</span></a>
        </nav>
        <div className="hero-inner">
          <div className="hero-copy">
            <div className="eyebrow"><Sparkles size={16} />AIGC VIDEO / VISUAL WORKFLOW</div>
            <h1>于效宽<span>AI 视频设计师</span></h1>
            <p>专注 AI 短剧、二次元漫剧与广告短片的视觉生成，将提示词、模型工作流和镜头制作整合成稳定的内容生产链路。</p>
            <div className="hero-actions"><a className="primary-action" href="#projects"><Play size={18} fill="currentColor" />查看作品</a><a className="ghost-action" href="#profile">了解经历<ArrowUpRight size={18} /></a></div>
          </div>
          <div className="hero-panel"><div className="signal-line"><span /><span /><span /></div><p>Current Focus</p><strong>AI Short Film Production</strong><div className="mini-grid"><span>Prompt</span><span>Character</span><span>Scene</span><span>Motion</span></div></div>
        </div>
      </section>

      <section className="profile section" id="profile">
        <div className="section-heading"><span>Profile</span><h2>从空间设计转向 AI 视频，把审美判断落到可交付的镜头里。</h2></div>
        <div className="profile-layout">
          <div className="portrait-frame"><ScratchReveal /><div className="portrait-caption"><Bot size={20} /><span>AI visual identity</span></div></div>
          <div className="profile-content">
            <p className="lead">我是于效宽，环境艺术设计本科背景，现以 AI 视频设计师为核心方向。曾在文化传媒公司负责 AI 短剧、二次元漫剧视觉素材制作，使用 Midjourney、SD WebUI、ComfyUI 生成场景与人物原画，并通过 AI 视频工具完成图片动态化与短剧镜头生成。</p>
            <p>过去的室内设计经历让我对空间、材质、光线和画面秩序有长期训练；AIGC 工作流则让我能把这些审美判断转化为提示词、模型节点和可复用流程，服务更高频的视频内容生产。</p>
            <div className="contact-strip"><span><MapPin size={18} />广州 / 可远程协作</span><span><MessageCircle size={18} />微信：待补充</span><span><Mail size={18} />邮箱：待补充</span></div>
            <div className="stats-grid">{stats.map(([value, label]) => <div className="stat" key={label}><strong>{value}</strong><span>{label}</span></div>)}</div>
          </div>
        </div>
      </section>

      <section className="projects section" id="projects">
        <div className="section-heading split-heading"><div><span>Selected Projects</span><h2>精选项目</h2></div><p>从角色、场景、提示词到动态镜头，展示 AI 视频设计中最关键的视觉判断和制作流程。</p></div>
        <div className="project-grid">{projects.map((project) => <article className="project-card" key={project.title}><img src={project.image} alt={project.title} /><div className="project-info"><span>{project.tag}</span><h3>{project.title}</h3><p>{project.summary}</p><div className="project-meta">{project.meta.map((item) => <small key={item}>{item}</small>)}</div></div></article>)}</div>
      </section>

      <section className="workflow section" aria-label="制作过程"><div className="workflow-copy"><span>Workflow Evidence</span><h2>把灵感变成可复用流程。</h2><p>作品集中保留了提示词生成、素材管理和视频制作过程。网站后续可替换成完整项目截图、视频片段和上线链接。</p></div><div className="workflow-images"><img src={asset('workflow-01.png')} alt="AI 视频制作工作流截图" /><img src={asset('workflow-02.png')} alt="视觉素材生成工作流截图" /></div></section>

      <section className="strengths section" id="strengths"><div className="section-heading"><span>Strengths</span><h2>个人优势</h2></div><div className="strength-grid">{strengths.map(({ icon: Icon, title, text }) => <article className="strength-card" key={title}><div className="icon-box"><Icon size={24} /></div><h3>{title}</h3><p>{text}</p></article>)}</div></section>

      <section className="contact-finale" id="contact"><div className="contact-bg"><img src={asset('realistic-short.png')} alt="" /></div><div className="contact-content"><span>Contact</span><h2>一起把 AI 影像想法推进到可交付版本。</h2><p>当前开放 AI 短剧视觉、广告短片、角色与场景生成、AIGC 工作流搭建相关合作。</p><div className="contact-actions"><a href="mailto:example@example.com"><Mail size={20} />邮箱待补充</a><a href="#home">回到首页<ArrowUpRight size={20} /></a></div></div></section>
    </main>
  );
}

createRoot(document.getElementById('root')).render(<App />);
