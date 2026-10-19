const BaseLayout = () => {
  const PRINT_WIDTH = 945;
  const PRINT_HEIGHT = 1772;
  const UI_WIDTH = 300;

  return (
    <svg 
      viewBox={`0 0 ${PRINT_WIDTH} ${PRINT_HEIGHT}`} 
      style={{ width: UI_WIDTH, height: 'auto' }}
      className="bg-gray-200 border border-gray-300 shadow-xl"
    >
      <foreignObject x="0" y="0" width={PRINT_WIDTH} height={PRINT_HEIGHT}>
        {/* Anda bisa menulis HTML/React murni dan Tailwind di sini */}
        <div 
          // Gunakan namespace HTML agar React merendernya dengan benar di dalam SVG
          // xmlns="http://www.w3.org/1999/xhtml" 
          className="w-full h-full p-4 gap-4 flex flex-col bg-white"
          // style={{ padding: '40px', gap: '24px' }}
        >
          {/* Frame Foto */}
          {[1, 2, 3, 4].map((item) => (
            <div key={item} className="flex-1 bg-zinc-800 rounded-2xl" />
          ))}

          {/* Label */}
          <div 
            className="mt-4 text-center font-bold text-black"
            // style={{ fontSize: '64px', marginTop: '16px' }}
          >
            kyoupix
          </div>
        </div>
      </foreignObject>
    </svg>
  );
}

export default BaseLayout;