import React from 'react';
import { Book } from '../types';
import { BookOpen, Star, Sparkles, ShoppingCart } from 'lucide-react';
import { motion } from 'motion/react';

interface BookCardProps {
  key?: string;
  book: Book;
  onOrder: (book: Book) => void;
  onViewDetails: (book: Book) => void;
}

export default function BookCard({ book, onOrder, onViewDetails }: BookCardProps) {
  const discountPercent = Math.round(((book.originalPrice - book.price) / book.originalPrice) * 100);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -6 }}
      transition={{ duration: 0.4 }}
      className="bg-white rounded-2xl shadow-sm border border-emerald-100/80 overflow-hidden flex flex-col h-full hover:shadow-md hover:border-emerald-200 transition-all duration-300"
    >
      {/* Cover container */}
      <div 
        onClick={() => onViewDetails(book)}
        className="relative bg-gradient-to-br from-emerald-50 to-emerald-100/50 p-6 flex justify-center items-center h-72 cursor-pointer group/cover"
      >
        <span className="absolute top-4 left-4 bg-emerald-500 text-white font-semibold font-display text-xs px-3 py-1.5 rounded-full shadow-sm flex items-center gap-1 z-10">
          <Sparkles className="w-3.5 h-3.5 animate-pulse" />
          Tiết kiệm {discountPercent}%
        </span>
        
        {/* Decorative elements */}
        <div className="absolute inset-0 bg-[radial-gradient(#86efac_1px,transparent_1px)] [background-size:16px_16px] opacity-30"></div>
        
        {/* Soft Shadow effect for 3D appearance */}
        <div className="relative group perspective-1000">
          <img
            src={book.coverImage}
            alt={book.title}
            className="w-40 h-56 object-cover rounded-md shadow-xl border border-emerald-200/50 transform group-hover/cover:scale-103 group-hover/cover:rotate-y-6 transition-transform duration-500 rounded-r-lg"
            referrerPolicy="no-referrer"
          />
          <div className="absolute left-0 top-0 bottom-0 w-2.5 bg-gradient-to-r from-black/20 via-white/10 to-transparent rounded-l-md animate-pulse"></div>
        </div>
      </div>

      {/* Book details */}
      <div className="p-6 flex flex-col flex-grow">
        <div className="flex items-center gap-1.5 text-xs font-semibold text-emerald-800 uppercase tracking-wider mb-2">
          <BookOpen className="w-3.5 h-3.5" />
          {book.author}
        </div>
        
        <h3 
          onClick={() => onViewDetails(book)}
          className="font-display font-bold text-xl text-neutral-800 mb-2 leading-tight hover:text-emerald-700 transition-colors cursor-pointer"
        >
          {book.title}
        </h3>
        
        <div className="flex items-center gap-1 mb-3">
          {[...Array(5)].map((_, i) => (
            <Star key={i} className="w-4 h-4 fill-amber-400 text-amber-400" />
          ))}
          <span className="text-xs text-neutral-500 ml-1">(4.9/5 • 1.2k+ đánh giá)</span>
        </div>

        <p className="text-neutral-600 text-sm mb-2 line-clamp-3">
          {book.description}
        </p>

        <button 
          onClick={() => onViewDetails(book)}
          className="text-emerald-600 hover:text-emerald-800 text-xs font-extrabold mb-5 flex items-center gap-1 transition-colors cursor-pointer text-left focus:outline-none"
        >
          Xem chi tiết sách & trích đoạn tinh hoa →
        </button>

        {/* Highlights */}
        <div className="border-t border-emerald-50/80 pt-4 mb-6 flex-grow">
          <h4 className="text-xs font-bold text-emerald-900 mb-2 uppercase tracking-wide">Điểm nổi bật phụ lục:</h4>
          <ul className="space-y-1.5">
            {book.highlights.slice(0, 3).map((hl, idx) => (
              <li key={idx} className="text-xs text-neutral-600 flex items-start gap-1.5">
                <span className="text-emerald-500 mt-0.5 font-bold">✓</span>
                <span className="leading-tight">{hl}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Pricing & Order action */}
        <div className="mt-auto border-t border-emerald-50/80 pt-4 flex items-center justify-between">
          <div className="flex flex-col">
            <span className="text-xs text-neutral-400 line-through">
              {book.originalPrice.toLocaleString('vi-VN')} đ
            </span>
            <span className="text-2xl font-display font-extrabold text-emerald-700">
              {book.price.toLocaleString('vi-VN')} đ
            </span>
          </div>
          
          <button
            onClick={() => onOrder(book)}
            id={`btn-buy-${book.id}`}
            className="bg-emerald-600 hover:bg-emerald-700 text-white font-medium text-sm px-4.5 py-2.5 rounded-xl shadow-sm hover:shadow-md transition-all duration-200 flex items-center gap-2 cursor-pointer border border-emerald-700/10 active:scale-95"
          >
            <ShoppingCart className="w-4 h-4" />
            Mua Sách
          </button>
        </div>
      </div>
    </motion.div>
  );
}
