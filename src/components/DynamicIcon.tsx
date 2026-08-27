import React from 'react';
import * as LucideIcons from 'lucide-react';

interface DynamicIconProps {
  name: string;
  className?: string;
  style?: React.CSSProperties;
}

export const DynamicIcon: React.FC<DynamicIconProps> = ({ name, className = 'w-4 h-4', style }) => {
  // normalize name if needed safely
  const safeName = typeof name === 'string' ? name : '';
  const cleanName = safeName.replace(/^fa-/, '').replace(/-/g, '').toLowerCase();
  // Map common icons
  const iconMap: Record<string, string> = {
    film: 'Film',
    video: 'Video',
    bullhorn: 'Megaphone',
    megaphone: 'Megaphone',
    language: 'Languages',
    languages: 'Languages',
    palette: 'Palette',
    brush: 'Brush',
    music: 'Music',
    image: 'Image',
    microphone: 'Mic',
    mic: 'Mic',
    robot: 'Bot',
    bot: 'Bot',
    wand: 'Wand2',
    magic: 'Sparkles',
    sparkles: 'Sparkles',
    house: 'Home',
    home: 'Home',
    tag: 'Tag',
    tags: 'Tag',
    star: 'Star',
    bolt: 'Zap',
    zap: 'Zap',
    fire: 'Flame',
    flame: 'Flame',
    heart: 'Heart',
    leaf: 'Leaf',
    cloud: 'Cloud',
    crown: 'Crown',
    gem: 'Gem',
    rocket: 'Rocket',
    camera: 'Camera',
    cameraretro: 'Camera',
    gear: 'Settings',
    settings: 'Settings',
    users: 'Users',
    user: 'User',
    shield: 'ShieldCheck',
    shieldhalved: 'Shield',
    key: 'Key',
    cpu: 'Cpu',
    layers: 'Layers',
    download: 'Download',
    upload: 'Upload',
    trash: 'Trash2',
    edit: 'Edit3',
    pen: 'PenTool',
    check: 'Check',
    checkcircle: 'CheckCircle2',
    xmark: 'X',
    play: 'Play',
    pause: 'Pause',
    volume: 'Volume2',
  };

  const iconsRecord = LucideIcons as unknown as Record<string, React.ComponentType<any>>;
  const lookupKey = iconMap[cleanName] || safeName;
  const IconComponent = iconsRecord[lookupKey] || (safeName && iconsRecord[safeName]) || LucideIcons.Sparkles;

  return <IconComponent className={className} style={style} />;
};
