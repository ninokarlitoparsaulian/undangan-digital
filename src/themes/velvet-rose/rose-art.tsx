/** Inert, theme-local rose illustration with layered petals and foliage. */
export function VelvetRoseArt() {
  return (
    <div className="velvet-rose-art" aria-hidden="true">
      <svg viewBox="0 0 300 250" fill="none" focusable="false">
        <ellipse className="velvet-rose-art__shadow" cx="150" cy="229" rx="78" ry="10" fill="#3f132b" fillOpacity=".16" />
        <g className="velvet-rose-art__bloom">
          {/* Curving stem and two veined leaves. */}
          <path d="M157 128C145 162 139 195 151 227" stroke="#47604b" strokeWidth="5" strokeLinecap="round" />
          <path d="M148 185C111 184 88 169 75 142C107 143 138 154 148 185Z" fill="#627954" stroke="#405840" strokeWidth="1.5" />
          <path d="M147 184 86 150M116 166 109 151M130 175 105 175" stroke="#a5b28a" strokeWidth="1.5" strokeLinecap="round" />
          <path d="M145 207C170 177 196 166 224 170C209 201 180 218 145 207Z" fill="#506b4d" stroke="#3d5741" strokeWidth="1.5" />
          <path d="M148 207 214 176M179 193 185 177M192 186 207 188" stroke="#a1ad83" strokeWidth="1.5" strokeLinecap="round" />
          <path d="M150 145 126 119 149 130 171 117 162 143Z" fill="#49634a" />
          {/* Outer petals form an irregular, cupped rose silhouette. */}
          <path d="M151 143C111 145 81 129 78 103C75 86 84 72 100 69C88 50 105 31 128 34C138 13 170 12 185 32C211 26 230 43 223 65C247 75 249 101 231 119C213 141 181 151 151 143Z" fill="#86233e" stroke="#62192f" strokeWidth="1.5" />
          <path d="M151 143C109 143 88 125 83 106C101 112 123 109 147 119C169 129 195 126 228 112C214 139 180 150 151 143Z" fill="#ad3653" />
          <path d="M101 69C79 72 77 96 94 111C112 126 137 127 157 120C126 110 113 92 101 69Z" fill="#c34b68" stroke="#e17a8d" strokeWidth="1.5" />
          <path d="M223 65C244 72 244 96 229 111C213 125 187 131 161 121C191 113 207 93 223 65Z" fill="#a22b4c" stroke="#d5657d" strokeWidth="1.5" />
          <path d="M128 34C106 31 94 47 103 68C110 85 125 94 148 99C131 76 123 56 128 34Z" fill="#d76b82" stroke="#ef9eaa" strokeWidth="1.5" />
          <path d="M185 32C211 26 228 45 219 65C210 85 189 97 165 102C184 80 193 55 185 32Z" fill="#bb4260" stroke="#e58b98" strokeWidth="1.5" />
          <path d="M128 34C142 17 171 16 185 32C195 48 183 69 162 82C142 72 126 55 128 34Z" fill="#b73959" stroke="#e88b9e" strokeWidth="1.5" />
          {/* Overlapping inner petals and curled heart. */}
          <g className="velvet-rose-art__heart">
            <path d="M108 70C123 50 148 48 166 62C185 45 208 58 209 78C210 103 185 122 155 126C126 121 106 99 108 70Z" fill="#91243f" />
            <path d="M108 70C124 65 142 76 154 96C173 104 195 92 209 78C210 103 186 122 155 126C126 121 111 99 108 70Z" fill="#dc7087" stroke="#eaa0ac" strokeWidth="1.5" />
            <path d="M125 66C137 47 168 44 185 60C201 77 182 96 158 104C142 96 131 83 125 66Z" fill="#b73a58" stroke="#e58a9d" strokeWidth="1.5" />
            <path d="M135 69C141 53 167 51 178 64C187 77 170 88 155 87C143 86 138 79 135 69Z" fill="#e58ba0" />
            <path d="M146 68C154 59 170 62 171 71C172 79 160 82 154 77C150 74 156 69 161 72" stroke="#84213d" strokeWidth="3" strokeLinecap="round" />
            <path d="M124 88C134 101 146 107 163 108M177 95C188 91 195 86 199 80" stroke="#f3a9b4" strokeWidth="2" strokeLinecap="round" opacity=".8" />
          </g>
        </g>
        {/* Loose rose petals and small warm highlights. */}
        <g className="velvet-rose-art__petal velvet-rose-art__petal--one" fill="#d46a85">
          <path d="M46 138C28 131 27 115 39 110C54 115 59 126 46 138Z" />
        </g>
        <g className="velvet-rose-art__petal velvet-rose-art__petal--two" fill="#b84365">
          <path d="M259 145C242 142 237 128 248 121C265 122 269 136 259 145Z" />
        </g>
        <g className="velvet-rose-art__petal velvet-rose-art__petal--three" fill="#e7a1a9">
          <path d="M72 45C60 46 51 35 58 25C70 20 80 32 72 45Z" />
        </g>
        <g className="velvet-rose-art__sparkle" fill="#e4b579">
          <path d="m49 64 4 11 11 4-11 4-4 11-4-11-11-4 11-4Z" />
          <path d="m259 56 3 8 8 3-8 3-3 8-3-8-8-3 8-3Z" />
          <circle cx="230" cy="28" r="2.8" />
        </g>
      </svg>
    </div>
  );
}
