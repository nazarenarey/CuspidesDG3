#!/usr/bin/perl
# Minimal static file server for previewing the Cúspides landing page.
use strict;
use warnings;
use IO::Socket::INET;
use IO::Select;
use Cwd 'abs_path';
use File::Basename;

my $port = $ARGV[0] || 5500;
my $root = abs_path(dirname(__FILE__) . "/..");

my %mime = (
  html => 'text/html; charset=utf-8',
  css  => 'text/css; charset=utf-8',
  js   => 'application/javascript; charset=utf-8',
  png  => 'image/png',
  jpg  => 'image/jpeg',
  jpeg => 'image/jpeg',
  svg  => 'image/svg+xml',
  json => 'application/json; charset=utf-8',
);

my $server = IO::Socket::INET->new(
  LocalAddr => '127.0.0.1',
  LocalPort => $port,
  Proto     => 'tcp',
  Listen    => 10,
  ReuseAddr => 1,
) or die "Cannot bind to port $port: $!\n";

print "Serving $root on http://127.0.0.1:$port\n";

while (my $client = $server->accept()) {
  # Single process: serve each connection fully and fast. A per-connection
  # read timeout prevents an idle/speculative socket from blocking the loop.
  my $csel = IO::Select->new($client);
  unless ($csel->can_read(5)) { close $client; next; }

  my $req = <$client>;
  if ($req && $req =~ m{^GET\s+(\S+)\s+HTTP}) {
    my $path = $1;
    $path =~ s/\?.*$//;        # drop query string
    $path = '/index.html' if $path eq '/';
    $path =~ s/%20/ /g;        # basic decode for spaces
    my $file = $root . $path;

    if (-f $file) {
      my ($ext) = $file =~ /\.([^.]+)$/;
      my $type = $mime{lc($ext // '')} || 'application/octet-stream';
      open(my $fh, '<:raw', $file);
      local $/; my $data = <$fh>; close $fh;
      print $client "HTTP/1.1 200 OK\r\n";
      print $client "Content-Type: $type\r\n";
      print $client "Content-Length: " . length($data) . "\r\n";
      print $client "Connection: close\r\n\r\n";
      print $client $data;
    } else {
      my $body = "404 Not Found: $path";
      print $client "HTTP/1.1 404 Not Found\r\n";
      print $client "Content-Type: text/plain\r\n";
      print $client "Content-Length: " . length($body) . "\r\n";
      print $client "Connection: close\r\n\r\n";
      print $client $body;
    }
  }
  close $client;
}
