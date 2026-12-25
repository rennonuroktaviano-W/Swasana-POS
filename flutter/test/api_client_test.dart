import 'dart:convert';
import 'dart:io';

import 'package:flutter_test/flutter_test.dart';
import 'package:swasana_pos/services/api_client.dart';

void main() {
  late HttpServer server;
  late ApiClient client;

  setUp(() async {
    server = await HttpServer.bind(InternetAddress.loopbackIPv4, 0);
    client = ApiClient(baseUrl: 'http://127.0.0.1:${server.port}');
    server.listen((request) async {
      if (request.uri.path == '/gagal') {
        request.response.statusCode = 500;
      } else {
        request.response.write(await utf8.decodeStream(request));
      }
      await request.response.close();
    });
  });

  tearDown(() async {
    client.close();
    await server.close(force: true);
  });

  test('mengirim dan membaca JSON', () async {
    expect(await client.post('/echo', {'nama': 'Kopi'}), {'nama': 'Kopi'});
  });

  test('melempar ApiException saat status gagal', () {
    expect(
      client.get('/gagal'),
      throwsA(isA<ApiException>().having((e) => e.statusCode, 'status', 500)),
    );
  });

  test('menolak permintaan tanpa alamat API', () {
    expect(ApiClient(baseUrl: '').get('/'), throwsA(isA<ApiException>()));
  });
}
