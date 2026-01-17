
import React, { useEffect, useState } from 'react';
import { fetchMarketNews } from '../services/geminiService';
import { NewsItem } from '../types';
import { Newspaper, ExternalLink, RefreshCw, Loader2 } from 'lucide-react';

const NewsFeed: React.FC = () => {
  const [news, setNews] = useState<NewsItem[]>([]);
  const [loading, setLoading] = useState(true);

  const loadData = async () => {
    setLoading(true);
    try {
      const newsData = await fetchMarketNews('Indian Stock Market');
      setNews(newsData);
    } catch (error) {
      console.error("Failed to load news data", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between border-b border-[#363a45] pb-4">
        <div className="flex gap-6">
          <div className="flex items-center gap-2 text-blue-500 border-b-2 border-blue-500 pb-4 -mb-4 font-bold">
            <Newspaper size={18} /> Latest News
          </div>
        </div>
        <button 
          onClick={loadData}
          disabled={loading}
          className="p-2 hover:bg-[#1e222d] rounded-lg text-gray-400 transition-colors disabled:opacity-50"
        >
          {loading ? <Loader2 size={18} className="animate-spin" /> : <RefreshCw size={18} />}
        </button>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {[1, 2, 3, 4].map(i => (
            <div key={i} className="bg-[#131722] border border-[#363a45] rounded-xl p-6 animate-pulse space-y-4">
              <div className="h-4 bg-[#363a45] rounded w-1/4"></div>
              <div className="h-6 bg-[#363a45] rounded w-full"></div>
              <div className="h-20 bg-[#363a45] rounded w-full"></div>
            </div>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {news.length > 0 ? news.map((item) => (
            <div key={item.id} className="bg-[#131722] border border-[#363a45] hover:border-blue-500/50 transition-all rounded-xl p-6 flex flex-col group">
              <div className="flex justify-between items-start mb-3">
                <span className="text-[10px] font-bold text-blue-500 uppercase tracking-widest px-2 py-0.5 bg-blue-500/10 rounded">
                  {item.category || 'MARKET'}
                </span>
                <span className="text-[10px] text-gray-500">{item.time}</span>
              </div>
              <h3 className="text-lg font-bold mb-3 group-hover:text-blue-400 transition-colors leading-tight">
                {item.title}
              </h3>
              <p className="text-sm text-gray-400 mb-6 flex-1 line-clamp-3 leading-relaxed">
                {item.summary}
              </p>
              <div className="flex justify-between items-center mt-auto pt-4 border-t border-[#363a45]">
                <span className="text-xs font-medium text-gray-500">{item.source}</span>
                <a 
                  href={item.url} 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="text-blue-500 hover:text-blue-400 transition-colors flex items-center gap-1 text-xs font-bold"
                >
                  READ MORE <ExternalLink size={14} />
                </a>
              </div>
            </div>
          )) : (
            <div className="col-span-full text-center py-20 text-gray-500">
              No recent news items found.
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default NewsFeed;
