@extends('layouts.app')

@section('content')
<div x-data="dematelApp()" x-init="initApp()" class="space-y-8">
    
    <!-- Top Metrics -->
    @include('components.dashboard-metrics')

    <div class="grid grid-cols-1 xl:grid-cols-2 gap-8">
        <!-- Matrix Input -->
        <div class="space-y-8">
            @include('components.matrix-input')
            @include('components.results-table')
        </div>

        <!-- Charts -->
        <div>
            @include('components.causal-map')
        </div>
    </div>
</div>
@endsection

@push('scripts')
<script src="{{ asset('js/dematel-anp.js') }}"></script>
@endpush
