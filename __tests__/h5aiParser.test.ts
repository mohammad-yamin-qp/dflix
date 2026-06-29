const SAMPLE_HTML = `<!DOCTYPE html><html><body><div id="fallback"><table>
<tr><th></th><th>Name</th><th>Last modified</th><th>Size</th></tr>
<tr><td></td><td class="fb-n"><a href="..">Parent Directory</a></td><td class="fb-d"></td><td class="fb-s"></td></tr>
<tr><td></td><td class="fb-n"><a href="/DHAKA-FLIX-7/English%20Movies/%282024%29/">(2024)</a></td><td class="fb-d">2024-01-13 00:19</td><td class="fb-s"></td></tr>
<tr><td></td><td class="fb-n"><a href="/DHAKA-FLIX-7/English%20Movies/Hawa.2022.mkv">Hawa.2022.mkv</a></td><td class="fb-d">2024-01-10 12:00</td><td class="fb-s">2.1 GB</td></tr>
</table></div></body></html>`;

import {parseH5aiListing} from '../src/api/h5aiParser';

describe('parseH5aiListing', () => {
  it('parses folders and files from h5ai fallback table', () => {
    const entries = parseH5aiListing(
      SAMPLE_HTML,
      'http://172.16.50.7/DHAKA-FLIX-7/English%20Movies/',
    );

    expect(entries).toHaveLength(2);
    expect(entries[0]).toMatchObject({
      name: '(2024)',
      isDir: true,
      href: 'http://172.16.50.7/DHAKA-FLIX-7/English%20Movies/%282024%29/',
    });
    expect(entries[1]).toMatchObject({
      name: 'Hawa.2022.mkv',
      isDir: false,
    });
    expect(entries[1].size).toBeGreaterThan(1_000_000_000);
  });
});
